import { createFileRoute, Link } from '@tanstack/react-router';
import { ArrowUpRight, ArrowRight, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ModelCard } from '@/components/site/ModelCard';
import { EditorialVideo } from '@/components/site/EditorialVideo';
import { LEVELS, useModels } from '@/lib/models';
import couture from '@/assets/couture.asset.json';
import atelier from '@/assets/atelier.asset.json';
import hostess from '@/assets/hostess.jpg';
import shoot from '@/assets/photoshoot.jpg';

export const Route = createFileRoute('/')({
 head: () => ({ meta: [
  { title: 'VELIA RUNWAY — Talento, moda y alta costura en México' },
  { name: 'description', content: 'Modelos independientes, diseñadores, desfiles y castings. Descubre talento y oportunidades profesionales en México.' },
  { property: 'og:title', content: 'VELIA RUNWAY — Talento en su máxima expresión' },
  { property: 'og:description', content: 'Portafolios de modelos y convocatorias de agencias, marcas y diseñadores.' },
  { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' },
 ] }), component: Home,
});
function Home() {
 const { data: models } = useModels();
 return <main>
  <section className="editorial-hero relative overflow-hidden">
   <img src={couture.url} alt="Modelo con vestido escultórico de alta costura en una sesión editorial" width={1792} height={1008} className="absolute inset-0 h-full w-full object-cover" fetchPriority="high" />
   <div className="relative z-10 mx-auto flex h-full max-w-[1200px] flex-col justify-center px-6 md:px-8">
    <p className="editorial-kicker mb-6 text-platinum">MÉXICO · TALENTO INDEPENDIENTE</p>
    <h1 className="font-display text-7xl leading-none text-pearl md:text-8xl">VELIA RUNWAY<span className="text-primary">.</span></h1>
    <p className="mt-5 max-w-sm font-display text-3xl leading-tight text-pearl md:text-4xl">El talento merece<br /><em>un gran escenario.</em></p>
    <p className="mt-5 max-w-xs text-sm leading-relaxed text-platinum">Modelos. Diseñadores. Marcas.<br />Una nueva mirada al modelaje en México.</p>
    <div className="mt-8 flex flex-wrap gap-3"><Button variant="cherry" size="lg" asChild><Link to="/auth" search={{ tipo: 'model' }}>Crear mi portafolio <ArrowUpRight /></Link></Button><Button variant="glass" size="lg" asChild><Link to="/modelos" search={{ nivel: undefined }}>Descubrir talento <ArrowRight /></Link></Button></div>
   </div>
   <p className="absolute bottom-5 right-6 z-10 text-[10px] text-platinum">VELIA RUNWAY EDITORIAL / 01 · IMAGEN IA</p>
  </section>
  <div className="flex flex-wrap justify-between gap-4 border-b border-border px-6 py-5 text-xs text-muted-foreground md:px-10"><span>MODELAJE CON IDENTIDAD PROPIA</span><span>PORTAFOLIOS · CASTINGS · ALTA COSTURA</span><span className="text-platinum">INDEPENDIENTE. EXTRAORDINARIA.</span></div>
  <section className="paper-band"><div className="editorial-section">
   <div className="editorial-rule flex flex-wrap items-end justify-between gap-5 pb-7"><div><p className="editorial-kicker mb-3 text-paper-muted">01 / EL UNIVERSO VELIA RUNWAY</p><h2 className="editorial-title">Encuentra tu <em>escenario.</em></h2></div><p className="max-w-xs text-sm leading-relaxed text-paper-muted">Del primer casting a la pasarela. Oportunidades para cada etapa de tu trayectoria.</p></div>
   <div className="mt-9 grid gap-7 md:grid-cols-3">
    <Link to="/castings" search={{ categoria: "diseno" }} className="group"><img src={atelier.url} alt="Diseñadora trabajando en un vestido en su atelier; imagen editorial IA" className="aspect-[3/4] w-full object-cover" loading="lazy" /><div className="mt-4 flex items-center justify-between"><h3 className="text-2xl">Diseñadores & alta costura</h3><ArrowUpRight className="size-5 shrink-0" /></div><p className="mt-2 text-sm text-paper-muted">Fittings, colecciones y proyectos de autor.</p></Link>
    <Link to="/castings" search={{ categoria: "desfile" }} className="group"><img src={couture.url} alt="Vestido de alta costura; imagen editorial IA" className="aspect-[3/4] w-full object-cover object-right" loading="lazy" /><div className="mt-4 flex items-center justify-between"><h3 className="text-2xl">Desfiles & pasarela</h3><ArrowUpRight className="size-5" /></div><p className="mt-2 text-sm text-paper-muted">Presencia, movimiento y expresión.</p></Link>
    <Link to="/castings" className="group"><img src={shoot} alt="Modelo en una producción fotográfica editorial" className="aspect-[3/4] w-full object-cover" loading="lazy" /><div className="mt-4 flex items-center justify-between"><h3 className="text-2xl">Castings & campañas</h3><ArrowUpRight className="size-5" /></div><p className="mt-2 text-sm text-paper-muted">Fotografía, comerciales y marcas.</p></Link>
   </div>
  </div></section>
  <section className="editorial-section"><div className="editorial-rule flex flex-wrap items-end justify-between gap-5 pb-7"><div><p className="editorial-kicker mb-3 text-muted-foreground">02 / TALENTO SIN LÍMITES</p><h2 className="editorial-title">Cada trayectoria.<br /><em>Una mirada única.</em></h2></div><Button variant="link" asChild><Link to="/modelos" search={{ nivel: undefined }}>Ver directorio <ArrowUpRight /></Link></Button></div>
   <div className="mt-8 grid grid-cols-2 gap-5 lg:grid-cols-4">{LEVELS.map((l,i) => <Link key={l.id} to="/modelos" search={{ nivel: l.id }} className="border-b border-border py-6"><p className="text-xs text-primary">0{i+1}</p><h3 className="mt-4 text-3xl">{l.label}</h3><p className="mt-3 text-sm text-muted-foreground">{l.blurb}</p><ArrowUpRight className="mt-5 size-5" /></Link>)}</div>
   {!!models?.length && <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{models.slice(0,4).map(m => <ModelCard key={m.id} m={m} />)}</div>
  </section>
  <section className="paper-band"><div className="editorial-section grid items-center gap-10 lg:grid-cols-[.7fr_1.3fr]"><div><p className="editorial-kicker mb-5 text-paper-muted">03 / EN MOVIMIENTO</p><h2 className="editorial-title">La pasarela<br /><em>cobra vida.</em></h2><p className="mt-6 text-sm text-paper-muted">Una expresión de carácter, diseño y talento.</p><Button variant="link" className="mt-6 px-0" asChild><Link to="/castings" search={{ categoria: "desfile" }}>Explorar desfiles <ArrowUpRight /></Link></Button></div><EditorialVideo /></div></section>
  <section className="editorial-section grid items-center gap-10 md:grid-cols-2"><img src={hostess} alt="Modelo en evento de marca" className="aspect-[4/3] w-full object-cover" loading="lazy" /><div><p className="editorial-kicker mb-5 text-muted-foreground">04 / CONEXIONES PROFESIONALES</p><h2 className="editorial-title">El próximo rostro<br />de <em>tu marca.</em></h2><p className="mt-6 max-w-md text-muted-foreground">Agencias, empresas y diseñadores: encuentra talento con identidad y publica tu próxima convocatoria.</p><Button variant="cherry" size="lg" className="mt-7" asChild><Link to="/auth" search={{ tipo: 'agency' }}>Crear perfil de empresa <ArrowUpRight /></Link></Button></div></section>
  <section className="border-y border-border"><div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-6 px-6 py-10"><div className="flex items-center gap-4"><ShieldCheck className="size-7 text-electric" /><div><h2 className="text-2xl">Tu talento. Tus decisiones.</h2><p className="mt-2 text-sm text-muted-foreground">Contacto reservado a cuentas registradas. Reportes de convocatorias disponibles.</p></div></div><Button variant="outline" asChild><Link to="/precios">Conocer membresías <ArrowRight /></Link></Button></div></section>
 </main>;
}
