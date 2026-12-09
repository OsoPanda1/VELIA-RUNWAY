import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";

type Tipo = "model" | "agency";
export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>): { tipo?: Tipo | undefined } => ({
    tipo: s["tipo"] === "model" || s["tipo"] === "agency" ? (s["tipo"] as Tipo) : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Entrar o registrarse — VELIA RUNWAY" },
      { name: "description", content: "Crea tu cuenta de modelo o agencia en VELIA RUNWAY." },
      { property: "og:title", content: "Únete a VELIA RUNWAY" },
      { property: "og:description", content: "Regístrate como modelo o como agencia." },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"in" | "up">(search.tipo ? "up" : "in");
  const [tipo, setTipo] = useState<Tipo>(search.tipo ?? "model");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email") ?? "").trim().toLowerCase();
    const password = String(f.get("password") ?? "");
    setBusy(true);
    try {
      if (mode === "up") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: window.location.origin,
            data: { account_type: tipo, full_name: String(f.get("name") ?? "").trim() },
          },
        });
        if (error) throw error;
        if (data.session) {
          toast.success("Cuenta creada. Ya puedes completar tu perfil.");
          await navigate({ to: "/mi-perfil", replace: true });
        } else {
          toast.success("Solicitud de registro recibida. Confirma tu correo para activar la cuenta.");
        }
        return;
      }

      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw new Error("Correo o contraseña incorrectos.");
      await navigate({ to: "/mi-perfil", replace: true });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo completar la autenticación.");
    } finally {
      setBusy(false);
    }
  }

  async function google() {
    setBusy(true);
    try {
      const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin });
      if (result.error) throw result.error;
      if (!result.redirected) await navigate({ to: "/mi-perfil", replace: true });
    } catch {
      toast.error("No se pudo iniciar sesión con Google. Verifica que el proveedor esté habilitado en la configuración de autenticación.");
    } finally {
      setBusy(false);
    }
  }

  const tab = "flex-1 rounded-full py-2 text-sm transition-all";
  return (
    <main className="mx-auto max-w-md px-4 pt-20">
      <h1 className="text-center text-5xl"><span className="text-platinum-shine">{mode === "up" ? "Únete" : "Bienvenida"}</span><span className="text-cherry">.</span></h1>
      <div className="glass mt-10 rounded-[2rem] p-8">
        <div className="glass flex rounded-full p-1">
          <button className={`${tab} ${mode === "in" ? "bg-cherry text-primary-foreground" : ""}`} onClick={() => setMode("in")}>Entrar</button>
          <button className={`${tab} ${mode === "up" ? "bg-cherry text-primary-foreground" : ""}`} onClick={() => setMode("up")}>Registrarme</button>
        </div>
        <form onSubmit={submit} className="mt-6 space-y-3">
          {mode === "up" && (
            <>
              <div className="grid grid-cols-2 gap-2">
                {(["model", "agency"] as const).map((t) => (
                  <button type="button" key={t} onClick={() => setTipo(t)} className={`rounded-2xl border p-3 text-sm ${tipo === t ? "border-accent bg-secondary" : "border-border"}`}>
                    {t === "model" ? "Soy modelo" : "Agencia / Cliente"}
                  </button>
                ))}
              </div>
              <Input name="name" placeholder="Nombre" required className="h-11 rounded-xl" />
            </>
          )}
          <Input name="email" type="email" placeholder="Correo" required className="h-11 rounded-xl" />
          <Input name="password" type="password" placeholder="Contraseña" minLength={6} required className="h-11 rounded-xl" />
          <Button type="submit" variant="cherry" size="lg" className="w-full" disabled={busy}>{mode === "up" ? "Crear cuenta" : "Entrar"}</Button>
        </form>
        <div className="my-5 text-center text-xs text-muted-foreground">o</div>
        <button type="button" disabled={busy} onClick={google} className="flex h-11 w-full items-center justify-center gap-2.5 rounded-full border border-[#747775] bg-[#FFFFFF] text-sm font-medium text-[#1F1F1F]">
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>
          Continuar con Google
        </button>
      </div>
    </main>
  );
}
