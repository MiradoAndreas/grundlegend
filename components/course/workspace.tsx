import Image from "next/image";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Play,
  RotateCcw,
} from "lucide-react";
import { CourseLayout } from "./course-layout";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";

import { Guide, Quiz } from "./panels";

const actions = {
  lecon: "Suivant",
  exercice: "Vérifier",
  correction: "Leçon suivante",
};
type Screen = keyof typeof actions;

function Simulation() {
  return (
    <section className="simulation">
      <div className="px-5">
        <div className="flex flex-wrap items-center gap-2.5 text-sm font-medium text-muted-foreground">
          <span className="eyebrow">Ordonnancement du CPU</span> /{" "}
          <span>Leçon 20 sur 55</span>
        </div>
        <h1 className="mt-3 text-[clamp(27px,2.5vw,36px)] leading-tight font-bold tracking-[-.04em]">
          Files multiniveaux à rétroaction
        </h1>
        <p className="mt-3 max-w-[610px] text-[17px] leading-[26px] text-subtle">
          Comment répartir le temps du processeur entre les tâches rapides et
          celles qui demandent plus de calcul ?
        </p>
      </div>
      <Image
        unoptimized
        priority
        src="/illustrations/files.png"
        width={680}
        height={434}
        alt="Les tâches P1, P2 et P3 attendent le CPU dans les files Q2 (FCFS), Q1 (4 ms) et Q0 (2 ms)."
        className="mx-auto mt-4 w-full max-w-[680px]"
      />
      <div className="simulation-tools">
        <Button variant="outline" size="lg">
          <Play data-icon="inline-start" />
          Lancer la simulation
        </Button>
        <RotateCcw size={18} aria-label="Réinitialiser" />
        <div className="ml-auto flex items-center gap-[18px]">
          Temps écoulé{" "}
          <strong className="text-[15px] text-foreground">0 ms</strong>
          <Kbd>1×</Kbd>
        </div>
      </div>
    </section>
  );
}

function LessonFooter({ screen }: { screen: Screen }) {
  const current = screen === "lecon" ? 1 : 7;
  return (
    <footer className="lesson-footer">
      <span className="flex items-center gap-2.5 text-[15px] font-medium text-muted-foreground">
        <Clock size={18} />8 min
      </span>
      <ol className="flex gap-2.5" aria-label="Étapes">
        {[1, 2, 3, 4, 5, 6, 7].map((step) => (
          <li key={step} aria-current={step === current ? "step" : undefined}>
            {step < current ? (
              <Check size={18} aria-label={`Étape ${step} terminée`} />
            ) : (
              step
            )}
          </li>
        ))}
      </ol>
      <div className="flex items-center gap-2.5">
        <ChevronLeft size={20} className="text-muted-foreground" />
        <Button size="lg">
          {actions[screen]} <ChevronRight data-icon="inline-end" />
        </Button>
      </div>
    </footer>
  );
}

export function Workspace({ screen = "lecon" }: { screen?: Screen }) {
  return (
    <CourseLayout>
      <div className="lesson-body">
        <Simulation />
        {screen === "lecon" ? (
          <Guide />
        ) : (
          <Quiz corrected={screen === "correction"} />
        )}
      </div>
      <LessonFooter screen={screen} />
    </CourseLayout>
  );
}
