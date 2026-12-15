import { useEffect, useRef } from 'react';
import anime from 'animejs';
import { ArrowRight, Brain, Check, Code2, Database, FileText, Rocket, Upload } from 'lucide-react';

const steps = [
  { eyebrow: 'INGESTA INTELIGENTE', title: 'Todo tu conocimiento, en un solo lugar.', icon: Upload },
  { eyebrow: 'RECUPERACIÓN PRECISA', title: 'El contexto correcto, no solo palabras.', icon: Brain },
  { eyebrow: 'DESPLIEGUE INMEDIATO', title: 'Un endpoint. Todos tus agentes.', icon: Rocket },
];

export default function KnowledgeFlow({ activeStep }: { activeStep: number }) {
  const contentRef = useRef<HTMLDivElement>(null);
  const current = steps[activeStep] ?? steps[0];
  const Icon = current.icon;

  useEffect(() => {
    if (!contentRef.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    anime({
      targets: contentRef.current.querySelectorAll('[data-flow-enter]'),
      translateY: [16, 0],
      opacity: [0, 1],
      delay: anime.stagger(70),
      duration: 500,
      easing: 'easeOutExpo',
    });
  }, [activeStep]);

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card/60 shadow-2xl">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <span className="font-mono text-[10px] tracking-widest text-muted-foreground">PIPELINE RAG / EN VIVO</span>
        <span className="font-mono text-[10px] text-primary">0{activeStep + 1} — 03</span>
      </div>

      <div className="p-5 md:p-7">
        <div className="mb-8 grid grid-cols-3 gap-2">
          {steps.map((step, index) => (
            <div key={step.eyebrow} className="space-y-2">
              <div className={`h-0.5 overflow-hidden rounded-full bg-border ${index <= activeStep ? 'bg-primary/60' : ''}`}>
                <div className={`h-full origin-left bg-primary transition-transform duration-500 ${index <= activeStep ? 'scale-x-100' : 'scale-x-0'}`} />
              </div>
              <span className={`block font-mono text-[9px] tracking-wider transition-colors ${index === activeStep ? 'text-primary' : 'text-muted-foreground'}`}>0{index + 1}</span>
            </div>
          ))}
        </div>

        <div ref={contentRef} key={activeStep} className="min-h-[330px]">
          <div data-flow-enter className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary">
            <Icon className="h-5 w-5" />
          </div>
          <p data-flow-enter className="mb-2 font-mono text-[10px] tracking-widest text-primary">{current.eyebrow}</p>
          <h3 data-flow-enter className="mb-7 max-w-sm text-2xl leading-tight">{current.title}</h3>

          {activeStep === 0 && <IngestVisual />}
          {activeStep === 1 && <RetrieveVisual />}
          {activeStep === 2 && <DeployVisual />}
        </div>
      </div>
    </div>
  );
}

function IngestVisual() {
  return (
    <div className="space-y-3">
      {['informe-anual.pdf', 'base-conocimiento.md', 'clientes.csv'].map((file, index) => (
        <div data-flow-enter key={file} className="flex items-center gap-3 rounded-lg border border-border bg-background/60 p-3">
          <FileText className="h-4 w-4 text-primary" />
          <span className="font-mono text-[11px]">{file}</span>
          <span className="ml-auto font-mono text-[9px] text-muted-foreground">{[128, 64, 92][index]} chunks</span>
          <Check className="h-3.5 w-3.5 text-primary" />
        </div>
      ))}
    </div>
  );
}

function RetrieveVisual() {
  return (
    <div className="rounded-xl border border-border bg-background/60 p-4">
      <div className="mb-4 flex items-center gap-2 font-mono text-[10px] text-muted-foreground">
        <Database className="h-4 w-4 text-primary" /> TOP 3 FRAGMENTOS · RRF
      </div>
      {[
        ['Política de devoluciones · §4.2', '0.96', 'w-[96%]'],
        ['Condiciones de compra · §8', '0.89', 'w-[89%]'],
        ['Guía de soporte · §12.1', '0.81', 'w-[81%]'],
      ].map(([label, score, width]) => (
        <div data-flow-enter key={label} className="mb-4 last:mb-0">
          <div className="mb-2 flex justify-between gap-3 text-[11px]"><span>{label}</span><span className="font-mono text-primary">{score}</span></div>
          <div className="h-1 rounded-full bg-border"><div className={`h-full rounded-full bg-primary ${width}`} /></div>
        </div>
      ))}
    </div>
  );
}

function DeployVisual() {
  return (
    <div className="space-y-3">
      <div data-flow-enter className="rounded-xl border border-border bg-background/70 p-4">
        <div className="mb-3 flex items-center gap-2 font-mono text-[10px] text-muted-foreground"><Code2 className="h-4 w-4 text-primary" /> POST /v1/query</div>
        <code className="block text-[11px] leading-relaxed text-muted-foreground"><span className="text-primary">{`{ "answer":`}</span><br />&nbsp;&nbsp;"Tienes 30 días...",<br />&nbsp;&nbsp;<span className="text-primary">"citations": [1]</span><br />{`}`}</code>
      </div>
      <div data-flow-enter className="flex items-center justify-between rounded-lg border border-primary/25 bg-primary/5 p-3 font-mono text-[10px] text-primary">
        API REST + MCP + STREAMING <ArrowRight className="h-4 w-4" />
      </div>
    </div>
  );
}
