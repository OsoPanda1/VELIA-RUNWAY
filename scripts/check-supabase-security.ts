import postgres from "postgres";
import {
  auditSupabaseSecurity,
  type MediaBucket,
  type RlsStatus,
  type SupabasePolicy,
  type SupabaseTrigger,
} from "../src/lib/security-audit";

const databaseUrl = process.env.SUPABASE_DB_URL ?? process.env.DATABASE_URL;

if (!databaseUrl) {
  console.error("Security audit requires SUPABASE_DB_URL or DATABASE_URL. No connection string is printed.");
  process.exitCode = 2;
} else {
  const sql = postgres(databaseUrl, {
    max: 1,
    connect_timeout: 10,
    idle_timeout: 5,
    prepare: false,
    onnotice: () => undefined,
  });

  try {
    const findings = await sql.begin(async (transaction) => {
      await transaction`SET TRANSACTION READ ONLY`;
      await transaction`SET LOCAL statement_timeout = '10s'`;

      const policies = (await transaction.unsafe(
        `SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
         FROM pg_policies
         WHERE (schemaname = 'public' AND tablename IN ('model_contacts', 'profiles'))
            OR (schemaname = 'storage' AND tablename = 'objects')
         ORDER BY schemaname, tablename, policyname`,
      )) as unknown as SupabasePolicy[];

      const rlsStatuses = (await transaction.unsafe(
        `SELECT n.nspname AS schemaname,
                c.relname AS tablename,
                c.relrowsecurity AS rls_enabled
         FROM pg_class c
         JOIN pg_namespace n ON n.oid = c.relnamespace
         WHERE ((n.nspname = 'public' AND c.relname IN ('model_contacts', 'profiles', 'models'))
             OR (n.nspname = 'storage' AND c.relname = 'objects'))
           AND c.relkind IN ('r', 'p')`,
      )) as unknown as RlsStatus[];

      const profileTriggers = (await transaction.unsafe(
        `SELECT t.tgname AS trigger_name,
                pg_get_triggerdef(t.oid) AS definition,
                pg_get_functiondef(p.oid) AS function_definition
         FROM pg_trigger t
         JOIN pg_proc p ON p.oid = t.tgfoid
         WHERE t.tgrelid = 'public.profiles'::regclass
           AND NOT t.tgisinternal`,
      )) as unknown as SupabaseTrigger[];

      const buckets = (await transaction.unsafe(
        `SELECT id, public, file_size_limit, allowed_mime_types
         FROM storage.buckets
         WHERE id = 'model-media'
         LIMIT 1`,
      )) as unknown as MediaBucket[];

      return auditSupabaseSecurity({
        policies,
        rlsStatuses,
        profileTriggers,
        mediaBucket: buckets[0] ?? null,
      });
    });

    if (findings.length > 0) {
      console.error(`Supabase security audit failed: ${findings.length} finding(s).`);
      for (const finding of findings) {
        console.error(`[${finding.severity}] ${finding.id}: ${finding.message}`);
      }
      process.exitCode = 1;
    } else {
      console.log("Supabase security audit passed: no configured P0/P1 findings detected.");
    }
  } catch (error) {
    console.error("Supabase security audit could not complete. Verify database connectivity and read-only catalog permissions.");
    console.error(error instanceof Error ? error.message : "Unknown database audit error");
    process.exitCode = 2;
  } finally {
    await sql.end({ timeout: 5 });
  }
}
