import { Link, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";\nimport { useState } from "react";

export function SiteHeader() {
  const { user, loading, signOut } = useAuth();\n  const navigate = useNavigate();\n  const [signingOut, setSigningOut] = useState(false);\n\n  async function handleSignOut() {\n    setSigningOut(true);\n    try {\n      await signOut();\n      await navigate({ to: "/", replace: true });\n    } catch {\n      toast.error("No se pudo cerrar la sesión. Inténtalo de nuevo.");\n    } finally {\n      setSigningOut(false);\n    }\n  }
  return (
    <header className="sticky top-0 z-40 px-4 pt-4">
      <nav className="glass mx-auto flex max-w-6xl items-center justify-between rounded-full px-5 py-2.5">
        <Link to="/" className="font-display text-2xl">
          <span className="text-platinum-shine">VELIA</span><span className="text-cherry">RUNWAY.</span>
        </Link>
        <div className="hidden items-center gap-7 text-sm text-muted-foreground md:flex">
          <Link to="/modelos" search={{ nivel: undefined }} className="hover:text-foreground" activeProps={{ className: "text-foreground" }}>Modelos</Link>
          <Link to="/castings" className="hover:text-foreground" activeProps={{ className: "text-foreground" }}>Castings</Link>
          <Link to="/precios" className="hover:text-foreground" activeProps={{ className: "text-foreground" }}>Membresía</Link>
          {user && <Link to="/mi-perfil" className="hover:text-foreground" activeProps={{ className: "text-foreground" }}>Mi perfil</Link>}
        </div>
        {user ? (
          <Button variant="glass" size="sm" onClick={() => supabase.auth.signOut()}>Salir</Button>
        ) : (
          <Button variant="cherry" size="sm" asChild><Link to="/auth">Entrar</Link></Button>
        )}
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-32 border-t border-border px-4 py-12 text-center text-sm text-muted-foreground">
      <p className="font-display text-xl text-foreground">Lumière<span className="text-cherry">.</span></p>
      <p className="mt-2">Talento independiente · Castings · Pasarela · Producción editorial</p>\n      <p className="mt-2 text-xs">Las convocatorias y cuentas de agencias requieren verificación. No se garantizan contrataciones.</p>
    </footer>
  );
}
