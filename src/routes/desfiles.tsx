import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDown, ArrowRight, ArrowUpRight, CalendarDays, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EditorialVideo } from "@/components/site/EditorialVideo";
import couture from "@/assets/couture.asset.json";
import atelier from "@/assets/atelier.asset.json";
import shoot from "@/assets/photoshoot.jpg";

export const Route = createFileRoute("/desfiles")({
  head: () => ({
    meta: [
      { title: "Pasarela & desfiles — VELIA RUNWAY" },
      { name: "description", content: "Explora la cultura de pasarela, el diseño editorial y oportunidades de desfile para modelos y diseñadores en México." },
      { property: "og:title", content: "Pasarela & desfiles — VELIA RUNWAY" },
      { property: "og:description", content: "Diseño, movimiento y talento independiente en una misma pasarela." },
      { property: "og:type", content: "website" },
    ],
  }),
  component: RunwayEditorial,
});

function RunwayEditorial() {
  return (
    <main>
      <section className="editorial-hero relative overflow-hidden">
        <img
          src={couture.url}
          alt="Diseño de alta costura en una producción editorial; imagen ilustrativa"
          width={1792}
          height={1008}
          className="absolute inset-0 h-full w-full object-cover object-right"
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/65 to-background/10" />
        <div className="relative z-10 mx-auto flex h-full max-w-[1200px] flex-col justify-center px-6 py-20 md:px-8">
          <p className="editorial-kicker mb-6 text-platinum">VELIA RUNWAY / PASARELA 01</p>
          <h1 className="max-w-3xl font-display text-6xl leading-[.95] text-pearl md:text-8xl">
            La moda se expresa <em className="text-primary">en movimiento.</em>
          </h1>
          <p className="mt-6 max-w-lg text-base leading-relaxed text-platinum">
            Una mirada editorial a la presencia, el diseño y las personas que convierten una colección en una experiencia.
            Descubre oportunidades reales publicadas en la plataforma.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button variant="cherry" size="lg" asChild>
              <Link to="/castings" search={{ categoria: "desfile" }}>Explorar convocatorias <ArrowUpRight /></Link>
            </Button>
            <Button variant="glass" size="lg" asChild>
              <Link to="/auth" search={{ tipo: "model" }}>Crear mi portafolio <ArrowRight /></Link>
            </Button>
          </div>
        </div>
        <p className="absolute bottom-5 right-6 z-10 text-[10px] tracking-widest text-platinum">IMAGEN EDITORIAL ILUSTRATIVA</p>
      </section>

      <div className="flex flex-wrap justify-between gap-4 border-b border-border px-6 py-5 text-xs text-muted-foreground md:px-10">
        <span>DISEÑO DE AUTOR</span><span>CASTING · FITTING · PASARELA</span><span>CREATIVIDAD CON PROPÓSITO</span>
      </div>

      <section className="paper-band">
        <div className="editorial-section">
          <div className="editorial-rule flex flex-wrap items-end justify-between gap-5 pb-7">
            <div>
              <p className="editorial-kicker mb-3 text-paper-muted">01 / EL LENGUAJE DE LA PASARELA</p>
              <h2 className="editorial-title">Una colección.<br /><em>Muchas historias.</em></h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-paper-muted">
              Modelos, estilistas y diseñadores construyen juntos una visión. La selección visual de esta página es editorial; las convocatorias se muestran por separado.
            </p>
          </div>
          <div className="mt-9 grid gap-7 md:grid-cols-3">
            <article>
              <img src={atelier.url} alt="Diseño de vestuario en atelier; imagen editorial ilustrativa" className="aspect-[3/4] w-full object-cover" loading="lazy" />
              <p className="editorial-kicker mt-4 text-paper-muted">01 / DISEÑO</p>
              <h3 className="mt-2 text-2xl">La idea toma forma</h3>
              <p className="mt-2 text-sm text-paper-muted">Investigación, materiales y siluetas que definen una colección.</p>
            </article>
            <article>
              <img src={shoot} alt="Producción fotográfica de moda; imagen editorial ilustrativa" className="aspect-[3/4] w-full object-cover" loading="lazy" />
              <p className="editorial-kicker mt-4 text-paper-muted">02 / PRESENCIA</p>
              <h3 className="mt-2 text-2xl">El talento interpreta</h3>
              <p className="mt-2 text-sm text-paper-muted">Expresión, movimiento y profesionalismo ante la cámara.</p>
            </article>
            <article>
              <img src={couture.url} alt="Vestuario de alta costura; imagen editorial ilustrativa" className="aspect-[3/4] w-full object-cover object-right" loading="lazy" />
              <p className="editorial-kicker mt-4 text-paper-muted">03 / PASARELA</p>
              <h3 className="mt-2 text-2xl">El momento sucede</h3>
              <p className="mt-2 text-sm text-paper-muted">Una presentación colectiva donde cada detalle tiene intención.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="editorial-section grid items-center gap-10 lg:grid-cols-[.7fr_1.3fr]">
        <div>
          <p className="editorial-kicker mb-5 text-muted-foreground">02 / EN MOVIMIENTO</p>
          <h2 className="editorial-title">La mirada<br /><em>se vuelve experiencia.</em></h2>
          <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
            La pieza audiovisual se presenta como contenido editorial. No representa un evento anunciado ni una convocatoria activa.
          </p>
          <div className="mt-6 flex items-center gap-2 text-xs text-muted-foreground"><Sparkles className="size-4 text-primary" /> Dirección visual · VELIA RUNWAY</div>
        </div>
        <EditorialVideo />
      </section>

      <section className="paper-band">
        <div className="editorial-section flex flex-col items-start gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="editorial-kicker mb-4 text-paper-muted">03 / TU PRÓXIMO PASO</p>
            <h2 className="editorial-title">El siguiente desfile<br /><em>puede empezar aquí.</em></h2>
            <p className="mt-5 max-w-lg text-sm text-paper-muted">Consulta las oportunidades disponibles. Las convocatorias activas se publican por separado y deben revisarse antes de postularse.</p>
          </div>
          <Button variant="cherry" size="lg" asChild>
            <Link to="/castings" search={{ categoria: "desfile" }}>Ver oportunidades de pasarela <CalendarDays /></Link>
          </Button>
        </div>
      </section>
      <div className="flex justify-center py-8"><Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowDown className="size-4 rotate-90" /> Volver al inicio</Link></div>
    </main>
  );
}
