import { useEffect, useRef } from 'react';
import anime from 'animejs';
import { ArrowDown, ArrowRight, Braces, Check, Database, FileJson, FileText, Network, Sparkles } from 'lucide-react';

const sources = [
  { icon: FileText, name: 'manual-producto.pdf', meta: '248 fragmentos' },
  { icon: FileJson, name: 'politicas.json', meta: '86 fragmentos' },
  { icon: Braces, name: 'soporte.md', meta: '124 fragmentos' },
];

export default function HeroKnowledgeScene() {
  const sceneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const animations = [
      anime({
        autoplay: false,
        targets: scene.querySelectorAll('[data-source-row]'),
        translateY: [10, 0],
        opacity: [0, 1],
        delay: anime.stagger(140, { start: 500 }),
        duration: 650,
        easing: 'easeOutExpo',
      }),
      anime({
        autoplay: false,
        targets: scene.querySelectorAll('[data-packet]'),
        translateX: [0, 42],
        opacity: [
          { value: 0, duration: 0 },
          { value: 1, duration: 180 },
          { value: 1, duration: 980 },
          { value: 0, duration: 180 },
        ],
        duration: 1340,
        delay: anime.stagger(850, { start: 900 }),
        easing: 'linear',
        loop: true,
      }),
      anime({
        autoplay: false,
        targets: scene.querySelector('[data-orbit]'),
        rotate: '1turn',
        duration: 16000,
        easing: 'linear',
        loop: true,
      }),
      anime({
        autoplay: false,
        targets: scene.querySelector('[data-core]'),
        scale: [1, 1.06],
        duration: 1800,
        direction: 'alternate',
        easing: 'easeInOutSine',
        loop: true,
      }),
      anime({
        autoplay: false,
        targets: scene.querySelectorAll('[data-answer-line]'),
        translateY: [7, 0],
        opacity: [0, 1],
        delay: anime.stagger(120, { start: 1450 }),
        duration: 550,
        easing: 'easeOutExpo',
      }),
    ];

    const observer = new IntersectionObserver(
      ([entry]) => animations.forEach((animation) => entry.isIntersecting ? animation.play() : animation.pause()),
      { threshold: 0.05 },
    );
    observer.observe(scene);

    return () => {
      observer.disconnect();
      animations.forEach((animation) => animation.pause());
      anime.remove(scene.querySelectorAll('*'));
    };
  }, []);

  return (
    <div ref={sceneRef} className="knowledge-shell relative mx-auto mt-14 max-w-6xl overflow-hidden rounded-2xl border border-border bg-card/70 shadow-2xl backdrop-blur-xl md:mt-16" data-hero-scene>
      <div className="flex items-center justify-between border-b border-border px-4 py-3 md:px-6">
        <div className="flex items-center gap-3">
          <div className="flex gap-1.5" aria-hidden="true">
            <span className="h-2 w-2 rounded-full bg-muted-foreground/40" />
            <span className="h-2 w-2 rounded-full bg-muted-foreground/40" />
            <span className="h-2 w-2 rounded-full bg-primary/70" />
          </div>
          <span className="font-mono text-[10px] tracking-[0.18em] text-muted-foreground">RAGIFY / KNOWLEDGE ENGINE</span>
        </div>
        <div className="flex items-center gap-2 font-mono text-[9px] tracking-widest text-primary md:text-[10px]">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-50" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
          </span>
          SISTEMA ACTIVO
        </div>
      </div>

      <div className="knowledge-grid grid gap-4 p-4 md:p-6 lg:grid-cols-[1fr_64px_0.9fr_64px_1.15fr] lg:items-stretch lg:gap-0 lg:p-8">
        <div className="rounded-xl border border-border bg-background/70 p-4 md:p-5">
          <div className="mb-5 flex items-center justify-between">
            <span className="font-mono text-[10px] tracking-widest text-muted-foreground">01 / TUS FUENTES</span>
            <Database className="h-4 w-4 text-primary" />
          </div>
          <div className="space-y-2.5">
            {sources.map(({ icon: Icon, name, meta }) => (
              <div key={name} data-source-row className="flex items-center gap-3 rounded-lg border border-border/80 bg-card/60 p-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="truncate font-mono text-[11px] text-foreground">{name}</p>
                  <p className="mt-1 text-[10px] text-muted-foreground">{meta}</p>
                </div>
                <Check className="ml-auto h-3.5 w-3.5 shrink-0 text-primary" />
              </div>
            ))}
          </div>
          <p className="mt-4 font-mono text-[9px] tracking-wider text-muted-foreground">PDF · JSON · MD · CSV · HTML</p>
        </div>

        <FlowConnector />

        <div className="relative flex min-h-[248px] flex-col items-center justify-center overflow-hidden rounded-xl border border-primary/25 bg-primary/[0.035] p-5 text-center">
          <div className="absolute inset-0 bg-dots opacity-40" />
          <div className="relative mb-5 flex h-28 w-28 items-center justify-center">
            <div data-orbit className="absolute inset-0 rounded-full border border-dashed border-primary/40">
              <span className="absolute left-1/2 top-[-4px] h-2 w-2 -translate-x-1/2 rounded-full bg-primary shadow-glow" />
              <span className="absolute bottom-[13%] right-[8%] h-1.5 w-1.5 rounded-full bg-accent" />
            </div>
            <div className="absolute inset-3 rounded-full border border-border" />
            <div data-core className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-primary/40 bg-card text-primary">
              <Sparkles className="h-7 w-7" />
            </div>
          </div>
          <p className="relative font-mono text-[10px] tracking-[0.18em] text-primary">BÚSQUEDA HÍBRIDA</p>
          <p className="relative mt-2 text-xs leading-relaxed text-muted-foreground">FTS + vectores + RRF</p>
          <div className="relative mt-4 flex gap-1.5">
            {[0, 1, 2, 3, 4].map((bar) => (
              <span key={bar} className="w-4 rounded-full bg-primary/70" style={{ height: `${4 + ((bar * 3) % 8)}px`, opacity: 0.35 + bar * 0.12 }} />
            ))}
          </div>
        </div>

        <FlowConnector />

        <div className="rounded-xl border border-border bg-background/70 p-4 md:p-5">
          <div className="mb-5 flex items-center justify-between">
            <span className="font-mono text-[10px] tracking-widest text-muted-foreground">03 / RESPUESTA</span>
            <Network className="h-4 w-4 text-primary" />
          </div>
          <div className="rounded-lg border border-border bg-card/70 p-3.5">
            <p data-answer-line className="text-xs leading-relaxed text-muted-foreground">¿Cuál es la política de devoluciones?</p>
            <div className="my-3 h-px bg-border" />
            <p data-answer-line className="text-xs leading-relaxed text-foreground">
              Puedes devolver cualquier producto durante los <span className="text-primary">30 días</span> posteriores a la compra.
            </p>
            <div data-answer-line className="mt-3 flex items-center gap-2">
              <span className="rounded border border-primary/30 bg-primary/10 px-1.5 py-0.5 font-mono text-[9px] text-primary">[1] políticas.json</span>
              <span className="rounded border border-border px-1.5 py-0.5 font-mono text-[9px] text-muted-foreground">98% confianza</span>
            </div>
          </div>
          <div data-answer-line className="mt-4 grid grid-cols-3 gap-2">
            {['API REST', 'MCP', 'SSE'].map((item) => (
              <span key={item} className="rounded-md border border-border py-2 text-center font-mono text-[9px] tracking-wider text-muted-foreground">{item}</span>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-3 font-mono text-[9px] tracking-wider text-muted-foreground md:px-6">
        <span>458 FRAGMENTOS INDEXADOS</span>
        <span className="text-primary">RESPUESTA VERIFICABLE · 84 MS</span>
      </div>
    </div>
  );
}

function FlowConnector() {
  return (
    <>
      <div className="relative hidden items-center lg:flex" aria-hidden="true">
        <div className="h-px w-full bg-gradient-to-r from-border via-primary/50 to-border" />
        <span data-packet className="absolute left-1 h-1.5 w-1.5 rounded-full bg-primary shadow-glow" />
        <ArrowRight className="absolute -right-1 h-3.5 w-3.5 text-primary/60" />
      </div>
      <div className="flex h-5 items-center justify-center lg:hidden" aria-hidden="true">
        <ArrowDown className="h-4 w-4 text-primary/60" />
      </div>
    </>
  );
}
