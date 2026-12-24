import Image from "next/image";
import { ArrowRight, Play } from "lucide-react";
import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardAction,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

const topics = [
  ["algorithmes", "Algorithmique", 32, "Débutant"],
  ["reseaux", "Réseaux informatiques", 24, "Intermédiaire"],
  ["algebre", "Algèbre linéaire", 28, "Débutant"],
  ["donnees", "Bases de données", 36, "Débutant"],
  ["probabilites", "Probabilités", 18, "Intermédiaire"],
  ["circuits", "Circuits électriques", 22, "Débutant"],
];

export function Explorer() {
  return (
    <>
      <Header />
      <main className="mx-auto w-[92%] max-w-[1224px] py-9">
        <section className="resume">
          <div className="p-5 sm:px-8 sm:py-[26px]">
            <p className="eyebrow">En cours / Leçon 20 sur 55</p>
            <h2 className="mt-1.5 text-[clamp(26px,3vw,34px)] leading-tight font-bold tracking-[-.04em]">
              Systèmes d’exploitation
            </h2>
            <p className="mt-1 text-lg text-subtle">
              Files multiniveaux à rétroaction
            </p>
            <div className="mt-[22px] flex items-center whitespace-nowrap gap-3 text-sm font-medium text-muted-foreground sm:gap-5">
              <Button size="lg">
                Reprendre <Play data-icon="inline-end" />
              </Button>
              <Progress
                value={35}
                aria-label="Progression"
                className="w-42 min-w-0 shrink"
              />
              35 %
            </div>
          </div>
          <Image
            unoptimized
            priority
            src="/illustrations/processeur.png"
            width={552}
            height={218}
            alt=""
          />
        </section>
        <div className="mt-10 mb-[26px] flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-[32px] leading-10 font-semibold tracking-[-.04em]">
            Explorer les thèmes
          </h1>
          <div className="filters flex flex-wrap gap-2">
            {["Tous", "Informatique", "Mathématiques", "Sciences"].map(
              (filter, i) => (
                <Button key={filter} variant="outline" aria-pressed={i === 0}>
                  {filter}
                </Button>
              ),
            )}
          </div>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {topics.map(([image, title, count, level]) => (
            <Card key={image} className="topic">
              <Image
                unoptimized
                src={`/illustrations/${image}.png`}
                alt=""
                width={394}
                height={110}
                className="h-[110px] w-full object-cover"
              />
              <CardHeader className="px-5 pt-4">
                <CardTitle>{title}</CardTitle>
                <CardDescription>
                  {count} leçons · {level}
                </CardDescription>
                <CardAction className="self-center">
                  <ArrowRight size={22} />
                </CardAction>
              </CardHeader>
            </Card>
          ))}
        </div>
      </main>
    </>
  );
}
