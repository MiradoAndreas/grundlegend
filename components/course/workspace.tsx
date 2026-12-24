import { sequences } from "../visualization/sequences";
import { Walkthrough } from "../visualization/walkthrough";
import { practice } from "./practice";
import Link from "next/link";
import { Check, ChevronLeft, Clock } from "lucide-react";
import { eq } from "drizzle-orm";
import { notFound, redirect } from "next/navigation";
import { catalog } from "@/lib/course";
import { db } from "@/lib/db";
import { lessons, steps } from "@/lib/db/schema";
import { CourseLayout } from "./course-layout";
import { Guide, NextButton, StepNavigation } from "./panels";
import { StepHeading } from "./step-heading";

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
    .select({ lesson: lessons, step: steps })
    .from(lessons)
    .innerJoin(steps, eq(steps.lessonId, lessons.id))
    .where(eq(lessons.id, unit.id))
    .orderBy(steps.position);
  const row = details.find((r) => r.step.id === current.id);
  if (!row) notFound();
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
    <CourseLayout key={group.id} course={course} current={unit.id}>
      <div className="lesson-body">
        <section className="guided-stage">
          <StepHeading stepId={current.id}>
            <div className="flex flex-wrap items-center gap-2.5 text-sm font-medium text-muted-foreground">
              <span className="eyebrow">{group.title}</span> /{" "}
              <span>
                {unit.title} · Étape {current.position}/{unit.steps.length}
              </span>
            </div>
            <h1 className="mt-3 text-[clamp(27px,2.5vw,36px)] leading-tight font-bold tracking-[-.04em]">
              {row.step.title}
            </h1>
            <p className="mt-3 max-w-[610px] text-[17px] leading-[26px] text-subtle">
              {row.step.body}
            </p>
          </StepHeading>
          {sequence && (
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
          intro={row.lesson.intro}
          detail={sequence?.detail}
          exercise={practice[unit.slug]}
          step={row.step}
          count={unit.steps.length}
          objectives={objectives}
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
                className="grid size-full place-items-center"
                aria-label={
                  "Étape " + s.position + (s.done ? ", terminée" : "")
                }
                href={s.path}
                prefetch={false}
              >
                {s.done ? <Check size={18} /> : s.position}
              </Link>
            </li>
          ))}
        </ol>
        <StepNavigation slug={course.slug} stepId={current.id}>
          <Link
            href={previous?.path ?? "/"}
            aria-label={previous ? "Étape précédente" : "Explorer"}
          >
            <ChevronLeft size={20} className="text-muted-foreground" />
          </Link>
          <NextButton
            end={unit.steps.at(-1) === current}
            last={unit.steps.at(-1) === current && index === units.length - 1}
          />
        </StepNavigation>
      </footer>
    </CourseLayout>
  );
}
