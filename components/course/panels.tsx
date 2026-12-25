"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { advance } from "@/app/actions";
import { useFormStatus } from "react-dom";
import { ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardAction,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Status } from "./outline";
import type { StepPresentation, steps } from "@/lib/db/schema";

export function StepNavigation({
  slug,
  stepId,
  children,
}: {
  slug: string;
  stepId: number;
  children: React.ReactNode;
}) {
  const router = useRouter();
  async function submit() {
    const next = await advance(slug, stepId);
    router.push(next);
  }
  return (
    <form className="flex items-center gap-2.5" action={submit}>
      {children}
    </form>
  );
}

export function NextButton({ last, end }: { last: boolean; end: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button size="lg" type="submit" disabled={pending}>
      {pending
        ? "Enregistrement…"
        : last
          ? "Terminer"
          : end
            ? "Leçon suivante"
            : "Suivant"}
      <ChevronRight data-icon="inline-end" />
    </Button>
  );
}
export function Guide({
  detail,
  exercise,
  step,
  count,
  objectives,
  presentation,
  quizNavigation,
}: {
  detail?: string;
  exercise?: [string, string];
  step: typeof steps.$inferSelect;
  count: number;
  presentation: StepPresentation | null;
  quizNavigation?: { slug: string; end: boolean; last: boolean };
  objectives: { title: string; done: boolean; active: boolean }[];
}) {
  const [answer, setAnswer] = useState<number | null>(null);
  const choices = presentation?.quiz;
  const selected = answer === null ? undefined : choices?.[answer];
  const explanation = presentation?.detail ?? detail;
  return (
    <div className="guide flex flex-col gap-5">
      <Card className="explanation">
        <CardHeader>
          <p className="eyebrow">
            Étape {step.position} sur {count} · {" "}
            {presentation?.name ?? (step.position === count
              ? "Bilan"
              : step.position === 1
                ? "Question de départ"
                : "Exemple guidé")}
          </p>
          <CardTitle aria-live="polite">{step.title}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-4 leading-relaxed text-subtle">{step.body}</p>
          {explanation && (
            <p className="mb-5 leading-relaxed text-subtle">{explanation}</p>
          )}
          {choices ? (
            <div className="space-y-3">
                {choices.map(({ label }, index) => (
                  <Button
                    key={label}
                    type="button"
                    variant="outline"
                    aria-pressed={answer === index}
                    className="w-full justify-start aria-pressed:border-primary"
                    onClick={() => setAnswer(index)}
                  >
                    {label}
                  </Button>
                ))}
                <div role="status" className="text-subtle">
                  {selected?.feedback}
                </div>
                {selected?.correct && quizNavigation && (
                  <StepNavigation slug={quizNavigation.slug} stepId={step.id}>
                    <NextButton end={quizNavigation.end} last={quizNavigation.last} />
                  </StepNavigation>
                )}
            </div>
          ) : presentation ? null : step.position === count && exercise ? (
            <div className="space-y-3">
              <p className="font-semibold text-primary">À toi de jouer</p>
              <p>{exercise[0]}</p>
              <details className="rounded-lg border bg-background/60 p-3">
                <summary className="cursor-pointer font-medium">
                  Voir la correction
                </summary>
                <p className="mt-2 text-subtle">{exercise[1]}</p>
              </details>
            </div>
          ) : step.position % 2 === 1 ? (
            <ol className="space-y-3">
              {step.rows.map((row, i) => (
                <li key={i} className="flex gap-3">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-accent text-sm text-primary">
                    {i + 1}
                  </span>
                  <div>
                    <strong>{row[0]}</strong>
                    <div className="text-sm text-muted-foreground">
                      {row
                        .slice(1)
                        .map((v, j) => step.headers[j + 1] + " · " + v)
                        .join(" / ")}
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <Table aria-label={step.title}>
              <TableHeader>
                <TableRow>
                  {step.headers.map((h) => (
                    <TableHead key={h}>{h}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {step.rows.map((row, i) => (
                  <TableRow key={i}>
                    {row.map((cell, j) => (
                      <TableCell key={j}>{cell}</TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
          {step.note && <p className="mt-5 rounded-lg border-l-2 border-primary bg-accent/50 p-3 text-sm text-subtle">
            {step.note}
          </p>}
        </CardContent>
      </Card>
      <Card className="objectives">
        <CardHeader>
          <CardTitle>Objectifs de la leçon</CardTitle>
          <CardAction>
            {objectives.filter((o) => o.done).length} / {objectives.length}
          </CardAction>
        </CardHeader>
        <CardContent>
          <ul>
            {objectives.map((o) => (
              <li key={o.title}>
                <Status
                  state={o.done ? "done" : o.active ? "current" : "pending"}
                />
                {o.title}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
