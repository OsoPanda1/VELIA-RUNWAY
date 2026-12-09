import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";

export function SiteHeader() {
  const { user, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await signOut();
      await navigate({ to: "/", replace: true });
      toast.success("Sesión cerrada.");
    } catch {
      toast.error("No se pudo cerrar la sesión. Inténtalo de nuevo.");
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 md:px-4 md:pt-4">
      <nav aria-label="Navegación principal" className="glass mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-5 gap-y-3 rounded-2xl px-4 py-3 md:flex-nowrap md:rounded-full md:px-5">
        <Link to="/" className="shrink-0 font-display text-xl tracking-wide md:text-2xl" aria-label="VELIA RUNWAY — inicio">
          <span className="text-platinum-shine">VELIA</span><span className="text-cherry"> RUNWAY</span><span className="text-cherry">.</span>
        </Link>
        <div className="hidden items-center gap-5 text-sm text-muted-foreground lg:flex">
          <Link to="/modelos" search={{ nivel: undefined }} className="transition-colors hover:text-foreground" activeProps={{ className: "text-foreground" }}>Talento</Link>
          <Link to="/castings" search={{ categoria: "casting" }} className="transition-colors hover:text-foreground" activeProps={{ className: "text-foreground" }}>Castings</Link>
          <Link to="/castings" search={{ categoria: "diseno" }} className="transition-colors hover:text-foreground">Diseñadores</Link>
          <Link to="/castings" search={{ categoria: "desfile" }} className="transition-colors hover:text-foreground">Desfiles</Link>
          <Link to="/precios" className="transition-colors hover:text-foreground" activeProps={{ className: "text-foreground" }}>Planes</Link>
          {user && <Link to="/mi-perfil" className="transition-colors hover:text-foreground" activeProps={{ className: "text-foreground" }}>Mi perfil</Link>}
        </div>
        <div className="ml-auto flex items-center gap-2">
          {user ? (
            <>
              <Link to="/mi-perfil" className="hidden text-sm text-muted-foreground hover:text-foreground sm:inline">Mi cuenta</Link>
              <Button variant="glass" size="sm" disabled={signingOut} onClick={handleSignOut}>{signingOut ? "Saliendo…" : "Salir"}</Button>
            </>
          ) : (
            <Button variant="cherry" size="sm" disabled={loading} asChild><Link to="/auth">{loading ? "Cargando…" : "Entrar"}</Link></Button>
          )}
        </div>
        <div className="flex w-full items-center justify-between gap-3 border-t border-border pt-2 text-xs text-muted-foreground lg:hidden">
          <Link to="/modelos" search={{ nivel: undefined }} className="hover:text-foreground">Talento</Link>
          <Link to="/castings" search={{ categoria: "casting" }} className="hover:text-foreground">Castings</Link>
          <Link to="/castings" search={{ categoria: "diseno" }} className="hover:text-foreground">Diseñadores</Link>
          <Link to="/castings" search={{ categoria: "desfile" }} className="hover:text-foreground">Desfiles</Link>
          <Link to="/precios" className="hover:text-foreground">Planes</Link>
        </div>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-32 border-t border-border px-4 py-12 text-center text-sm text-muted-foreground">
      <p className="font-display text-xl text-foreground">VELIA <span className="text-cherry">RUNWAY.</span></p>
      <p className="mt-2">Talento independiente · Castings · Pasarela · Producción editorial</p>
      <p className="mx-auto mt-3 max-w-2xl text-xs">Las convocatorias, las cuentas profesionales y las oportunidades comerciales requieren validación. La plataforma no garantiza contrataciones ni la veracidad de información no verificada.</p>
      <p className="mt-5 text-xs">© {new Date().getFullYear()} VELIA RUNWAY. Todos los derechos reservados.</p>
    </footer>
  );
}
