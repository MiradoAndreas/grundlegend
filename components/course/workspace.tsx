import Link from "next/link";
import { Check, ChevronLeft, Clock } from "lucide-react";
import { and, eq, gt } from "drizzle-orm";
import { notFound, redirect } from "next/navigation";
import { catalog } from "@/lib/course";
import { db } from "@/lib/db";
import { lessons, stepPresentations, steps } from "@/lib/db/schema";
import { CourseLayout } from "./course-layout";
import { Guide, NextButton, StepNavigation } from "./panels";
import { Fragment } from "react";
import { ModeClock } from "../visualization/modes/guide";
import { ModeScene } from "../visualization/modes/scene";
import { BootClock } from "../visualization/demarrage/guide";
import { BootScene } from "../visualization/demarrage/scene";
import { InterruptClock } from "../visualization/interruptions/guide";
import { InterruptScene } from "../visualization/interruptions/scene";
import { ComputerScene } from "../visualization/computer/scene";
import { SystemScene } from "../visualization/system/scene";
import { Machine } from "../visualization/machine";

export async function Workspace({
  slug,
  chapter,
  lesson,
  position,
}: {
  slug?: string;
  chapter?: string;
  lesson?: string;
  position?: number;
}) {
  const [course] = await catalog(slug);
  if (!course) return slug ? notFound() : redirect("/");
  if (!chapter) redirect(course.resume.path);
  if (chapter === "introduction" && course.slug === "systemes-d-exploitation")
    redirect("/lecon/systemes-d-exploitation/fondamentaux/role-du-systeme");
  const group = course.chapters.find((c) => c.slug === chapter);
  if (!group) notFound();
  if (!lesson) redirect(group.path);
  const unit = group.lessons.find((l) => l.slug === lesson);
  if (!unit) notFound();
  const units = course.chapters.flatMap((c) => c.lessons);
  const index = units.indexOf(unit);
  const current =
    position === undefined
      ? (unit.steps.find((s) => !s.done) ?? unit.steps[0])
      : unit.steps.find((s) => s.position === position);
  if (!current) notFound();
  const details = await db
    .select({
      lesson: lessons,
      step: steps,
      presentation: stepPresentations.data,
    })
    .from(lessons)
    .innerJoin(steps, eq(steps.lessonId, lessons.id))
    .leftJoin(stepPresentations, eq(stepPresentations.stepId, steps.id))
    .where(and(eq(lessons.id, unit.id), gt(steps.position, 0)))
    .orderBy(steps.position);
  const row = details.find((r) => r.step.id === current.id);
  if (!row) notFound();
  const { presentation } = row;
  const interruptions = row.lesson.diagram === "interruptions";
  const boot = row.lesson.diagram === "boot";
  const modes = row.lesson.diagram === "modes";
  const ClockProvider = modes
    ? ModeClock
    : boot
      ? BootClock
      : interruptions
        ? InterruptClock
        : Fragment;
  const hasQuiz = Boolean(presentation?.quiz);
  const end = unit.steps.at(-1) === current;
  const last = end && index === units.length - 1;
  const previous =
    unit.steps[unit.steps.indexOf(current) - 1] ??
    units[index - 1]?.steps.at(-1);
  const objectives = row.lesson.objectives.map((title, i) => ({
    title,
    done: details.every(
      ({ step }, j) => step.objective !== i || unit.steps[j].done,
    ),
    active: i === row.step.objective,
  }));
  return (
    <CourseLayout
      key={group.id}
      course={course}
      current={unit.id}
      allowSolo={!hasQuiz}
    >
      <ClockProvider>
        <div className="lesson-body">
          <section className="guided-stage">
            <div className="px-5">
              <div className="flex flex-wrap items-center gap-2.5 text-sm font-medium text-muted-foreground">
                <span className="eyebrow">{group.title}</span> /{" "}
                <span>
                  Leçon {index + 1} sur {units.length}
                </span>
              </div>
              <h1 className="mt-3 text-balance text-[clamp(27px,2.35vw,35px)] leading-tight font-bold tracking-[-.04em]">
                {unit.title.replace(" ?", "\u00a0?")}
              </h1>
              <p className="mt-3 max-w-[610px] text-[17px] leading-[26px] text-subtle">
                {row.lesson.intro}
              </p>
            </div>
            {modes ? (
              <ModeScene step={current.position} />
            ) : boot ? (
              <BootScene step={current.position} />
            ) : interruptions ? (
              <InterruptScene step={current.position} />
            ) : row.lesson.diagram === "motherboard" ? (
              <ComputerScene step={current.position} />
            ) : row.lesson.diagram === "system-map" ? (
              <SystemScene step={current.position} />
            ) : (
              presentation && (
                <Machine
                  key={current.id}
                  scene={presentation}
                  slug={unit.slug}
                />
              )
            )}
          </section>
          <Guide
            key={current.id}
            count={unit.steps.length}
            step={row.step}
            objectives={objectives}
            diagram={row.lesson.diagram}
            presentation={presentation}
            quizNavigation={
              hasQuiz ? { slug: course.slug, end, last } : undefined
            }
          />
        </div>
      </ClockProvider>
      <footer className="lesson-footer">
        <span className="flex items-center gap-2.5 text-[15px] font-medium text-muted-foreground">
          <Clock size={18} />
          {row.lesson.minutes} min
        </span>
        <ol className="flex gap-2.5" aria-label="Étapes">
          {unit.steps.map((s) => (
            <li
              key={s.id}
              aria-current={current.id === s.id ? "step" : undefined}
            >
              <Link
                className="flex size-full items-center justify-center gap-2"
                aria-label={
                  "Étape " + s.position + (s.done ? ", terminée" : "")
                }
                href={s.path}
                prefetch={false}
              >
                {s.done && current.id !== s.id ? (
                  <Check size={18} />
                ) : (
                  s.position
                )}
                {current.id === s.id && presentation && (
                  <span className="hidden @min-[960px]:inline">
                    {presentation.name}
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ol>
        <div className="flex items-center gap-2.5">
          <Link
            href={previous?.path ?? "/"}
            aria-label={previous ? "Étape précédente" : "Explorer"}
          >
            <ChevronLeft size={20} className="text-muted-foreground" />
          </Link>
          {!hasQuiz && (
            <StepNavigation slug={course.slug} stepId={current.id}>
              <NextButton end={end} last={last} />
            </StepNavigation>
          )}
        </div>
      </footer>
    </CourseLayout>
  );
}
