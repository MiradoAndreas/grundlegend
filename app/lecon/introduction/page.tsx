"use client";
import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  Check,
} from "lucide-react";
import { Header } from "@/components/header";
import { Stage } from "@/components/visualization/engine";
import { computer, connections } from "@/components/visualization/computer";
import { lesson } from "./lesson";

const answers = [
  [
    "La version recadrée",
    "Le recadrage était dans la mémoire vive. Elle perd son contenu à l’arrêt. Quelle version a été écrite sur le disque ?",
  ],
  [
    "La photo originale",
    "Exact ! Seule la copie en RAM a changé. Enregistrer aurait permis d’écrire le résultat sur le support de stockage.",
  ],
  [
    "Aucune photo",
    "L’arrêt efface la mémoire vive. Le fichier, lui, existait déjà sur le support de stockage. Essaie encore.",
  ],
];
export default function Introduction() {
  const [solo, toggle] = useState(false);
  const [index, go] = useState(0);
  const [paused, pause] = useState(false);
  const [replay, reset] = useState(0);
  const [answer, choose] = useState(-1);
  const step = lesson[index],
    quiz = index === lesson.length - 1;
  const control = "rounded-lg border p-2.5 hover:bg-accent disabled:opacity-35";
  function navigate(i: number) {
    go(i);
    if (window.scrollY > 0) window.scrollTo(0, 0);
    pause(false);
  }
  return (
    <>
      <Header course />
      <main className="mx-auto max-w-[1530px] px-4 py-5 sm:px-8">
        {!quiz && (
          <button
            type="button"
            className="solo-toggle mb-2 ml-auto flex"
            aria-pressed={solo}
            onClick={() => toggle(!solo)}
          >
            {solo ? "Avec explications" : "Animation seule"}
          </button>
        )}
        <div
          className={
            solo && !quiz
              ? "mx-auto max-w-[900px]"
              : "grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(355px,34%)]"
          }
        >
          <section className="flex min-w-0 flex-col">
            <p className="eyebrow">Fondamentaux · Introduction</p>
            <h1 className="mt-2 text-[clamp(24px,2.3vw,38px)] leading-tight font-bold tracking-tight">
              Qu’est-ce qu’un système d’exploitation ?
            </h1>
            <div className="relative grid flex-1 place-items-center">
              <div className="w-full max-w-[min(80vh,790px)]">
                <Stage
                  entities={computer}
                  links={connections}
                  scene={step}
                  description={step.caption}
                  paused={paused}
                  replay={replay}
                />
              </div>
            </div>
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <span className="size-2 shrink-0 rounded-full bg-primary" />
              <p className="mr-auto">{step.caption}</p>
              {!quiz && (
                <div className="flex gap-2 motion-reduce:hidden">
                  <button
                    className={control}
                    aria-label={paused ? "Lire" : "Pause"}
                    onClick={() => pause(!paused)}
                  >
                    {paused ? <Play size={16} /> : <Pause size={16} />}
                  </button>
                  <button
                    className={control}
                    aria-label="Rejouer"
                    onClick={() => {
                      reset(replay + 1);
                      pause(false);
                    }}
                  >
                    <RotateCcw size={16} />
                  </button>
                </div>
              )}
            </div>
          </section>
          <aside
            hidden={solo && !quiz}
            className="rounded-2xl border bg-card p-5 sm:p-6"
            aria-live="polite"
          >
            <div className="flex justify-between text-sm font-medium text-muted-foreground">
              Étape {index + 1} sur {lesson.length}
              <span className="text-primary">{step.name}</span>
            </div>
            <div className="mt-4 flex gap-1">
              {lesson.map((s, i) => (
                <div
                  key={s.name}
                  className={`h-1 flex-1 rounded-full ${i <= index ? "bg-primary" : "bg-border"}`}
                />
              ))}
            </div>
            <h2 className="mt-6 text-2xl leading-tight font-bold tracking-tight">
              {step.title}
            </h2>
            {[step.body, step.detail].map((p) => (
              <p
                key={p}
                className="mt-4 text-[16px] leading-relaxed text-subtle"
              >
                {p}
              </p>
            ))}
            {quiz ? (
              <div className="mt-5 grid gap-3">
                {answers.map(([label], i) => (
                  <button
                    key={label}
                    className={
                      control + " text-left aria-pressed:border-primary"
                    }
                    aria-pressed={answer === i}
                    onClick={() => choose(i)}
                  >
                    {label}
                  </button>
                ))}
                {answer >= 0 && (
                  <p
                    className={answer === 1 ? "text-green-300" : "text-primary"}
                  >
                    {answers[answer][1]}
                  </p>
                )}
              </div>
            ) : (
              <div className="mt-6 rounded-xl border border-primary/25 bg-primary/5 p-4 text-[15px] leading-relaxed">
                <strong className="mb-1 flex items-center gap-2 text-primary">
                  <Lightbulb size={17} />À retenir
                </strong>
                {step.tip}
              </div>
            )}
          </aside>
        </div>
        <nav
          aria-label="Étapes de l’introduction"
          className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t pt-4"
        >
          <button
            className={control}
            disabled={!index}
            onClick={() => navigate(index - 1)}
            aria-label="Précédent"
          >
            <ArrowLeft size={20} />
          </button>
          <div className="order-first flex w-full justify-between gap-1 sm:order-none sm:w-auto">
            {lesson.map((s, i) => (
              <button
                key={s.name}
                onClick={() => navigate(i)}
                aria-label={s.name}
                aria-current={i === index ? "step" : undefined}
                className="rounded-lg border px-3 py-2 text-sm aria-[current=step]:border-primary aria-[current=step]:bg-primary/15 aria-[current=step]:text-primary"
              >
                {i + 1}
                {i === index && (
                  <span className="ml-2 hidden lg:inline">{s.name}</span>
                )}
              </button>
            ))}
          </div>
          {quiz && answer === 1 ? (
            <Link
              className="flex items-center gap-2 rounded-lg bg-primary px-4 py-3 font-semibold text-primary-foreground"
              href="/lecon/systemes-d-exploitation/fondamentaux/demarrage?etape=1"
            >
              <Check size={18} />
              Du démarrage au bureau
            </Link>
          ) : (
            <button
              disabled={quiz}
              className="flex items-center gap-2 rounded-lg bg-primary px-5 py-3 font-semibold text-primary-foreground disabled:opacity-40"
              onClick={() => navigate(index + 1)}
            >
              Suivant <ArrowRight size={18} />
            </button>
          )}
        </nav>
      </main>
    </>
  );
}
