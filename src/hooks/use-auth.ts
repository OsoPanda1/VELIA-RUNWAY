import { useAuthContext } from "@/lib/auth-context";

/** Shared session state; does not create a second Supabase auth subscription. */
export function useAuth() {
  return useAuthContext();
}
