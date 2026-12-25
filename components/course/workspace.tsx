import { sequences } from "../visualization/sequences";
import { Walkthrough } from "../visualization/walkthrough";
import Link from "next/link";
import { Check, ChevronLeft, Clock } from "lucide-react";
import { eq } from "drizzle-orm";
import { notFound, redirect } from "next/navigation";
import { catalog } from "@/lib/course";
import { db } from "@/lib/db";
import { lessons, stepPresentations, steps } from "@/lib/db/schema";
import { CourseLayout } from "./course-layout";
import { Guide, NextButton, StepNavigation } from "./panels";
import { ComputerScene } from "./computer-scene";
import { practice } from "./practice";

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
    .select({ lesson: lessons, step: steps, presentation: stepPresentations.data })
    .from(lessons)
    .innerJoin(steps, eq(steps.lessonId, lessons.id))
    .leftJoin(stepPresentations, eq(stepPresentations.stepId, steps.id))
    .where(eq(lessons.id, unit.id))
    .orderBy(steps.position);
  const row = details.find((r) => r.step.id === current.id);
  if (!row) notFound();
  const { presentation } = row;
  const hasQuiz = Boolean(presentation?.quiz);
  const end = unit.steps.at(-1) === current;
  const last = end && index === units.length - 1;
  const sequence =
    course.slug === "systemes-d-exploitation"
      ? sequences[unit.slug]?.[current.position - 1]
      : undefined;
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
      <div className="lesson-body">
        <section className="guided-stage">
          <div className="px-5">
            <div className="flex flex-wrap items-center gap-2.5 text-sm font-medium text-muted-foreground">
              <span className="eyebrow">{group.title}</span> /{" "}
              <span>
                Leçon {index + 1} sur {units.length}
              </span>
            </div>
            <h1 className="mt-3 text-[clamp(27px,2.5vw,36px)] leading-tight font-bold tracking-[-.04em]">
              {unit.title}
            </h1>
            <p className="mt-3 max-w-[610px] text-[17px] leading-[26px] text-subtle">
              {row.lesson.intro}
            </p>
          </div>
          {presentation ? (
            <ComputerScene key={current.id} scene={presentation} caption={presentation.caption} />
          ) : sequence && (
            <Walkthrough
              key={current.id}
              sequence={sequence}
              title={row.step.title}
              slug={unit.slug}
              position={current.position}
            />
          )}
        </section>
        <Guide
          key={current.id}
          detail={sequence?.detail}
          exercise={practice[unit.slug]}
          count={unit.steps.length}
          step={row.step}
          objectives={objectives}
          presentation={presentation}
          quizNavigation={hasQuiz ? { slug: course.slug, end, last } : undefined}
        />
      </div>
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
                {s.done && current.id !== s.id ? <Check size={18} /> : s.position}
                {current.id === s.id && presentation && (
                  <span className="hidden @min-[960px]:inline">{presentation.name}</span>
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
