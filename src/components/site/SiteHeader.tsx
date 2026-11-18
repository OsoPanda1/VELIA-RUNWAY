import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";

export function SiteHeader() {
  const { user } = useAuth();
  return (
    <header className="sticky top-0 z-40 px-4 pt-4">
      <nav className="glass mx-auto flex max-w-6xl items-center justify-between rounded-full px-5 py-2.5">
        <Link to="/" className="font-display text-2xl">
          <span className="text-platinum-shine">Lumière</span><span className="text-cherry">.</span>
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
      <p className="mt-2">La vitrina de modelos independientes de México.</p>
    </footer>
  );
}
