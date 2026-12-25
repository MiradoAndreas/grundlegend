import { setDefaultAutoSelectFamilyAttemptTimeout } from "node:net";
import { drizzle } from "drizzle-orm/node-postgres";
import { sql, eq, and, inArray, gt, or, notInArray } from "drizzle-orm";
import {
  themes,
  chapters,
  lessons,
  steps,
  stepPresentations,
} from "./schema.ts";
import chapterData from "./chapters.json" with { type: "json" };
import { content } from "./content.mjs";

if (!process.env.DATABASE_URL) throw Error("DATABASE_URL manquante");
setDefaultAutoSelectFamilyAttemptTimeout(2500);
const targetSlug = process.argv.includes("--computer-only")
  ? "ordinateur"
  : process.argv.includes("--system-only")
    ? "role-du-systeme"
    : process.argv.includes("--interruptions-only")
      ? "interruptions"
      : process.argv.includes("--demarrage-only")
        ? "demarrage"
        : process.argv.includes("--modes-only")
          ? "modes"
          : null;
const db = drizzle(process.env.DATABASE_URL);
const excluded = (...fields) =>
  Object.fromEntries(
    fields.map((field) => [field, sql`excluded.${sql.identifier(field)}`]),
  );

try {
  await db.transaction(async (tx) => {
    const theme = {
      slug: "systemes-d-exploitation",
      title: "Systèmes d’exploitation",
      image: "processeur",
    };
    let entries;
    if (targetSlug) {
      const [group] = await tx
        .select({ id: chapters.id })
        .from(chapters)
        .innerJoin(themes, eq(chapters.themeId, themes.id))
        .where(
          and(eq(themes.slug, theme.slug), eq(chapters.slug, "fondamentaux")),
        );
      if (!group) throw Error("Chapitre Fondamentaux introuvable");
      const { slug, title, intro, diagram, labels, objectives, minutes } =
        content.find((l) => l.slug === targetSlug);
      entries = [
        {
          slug,
          title,
          intro,
          diagram,
          labels,
          objectives,
          minutes,
          chapterId: group.id,
          position:
            content
              .filter((l) => l.chapter === 1)
              .findIndex((l) => l.slug === targetSlug) + 1,
        },
      ];
    } else {
      const [saved] = await tx
        .insert(themes)
        .values(theme)
        .onConflictDoUpdate({ target: themes.slug, set: theme })
        .returning();
      const groups = await tx
        .insert(chapters)
        .values(
          chapterData.map((c, i) => ({
            ...c,
            themeId: saved.id,
            position: i + 1,
          })),
        )
        .onConflictDoUpdate({
          target: [chapters.themeId, chapters.slug],
          set: excluded("title", "objective", "content", "example", "position"),
        })
        .returning();
      // Park the previous order before upserting, retaining IDs and visitor progress.
      const chapterIds = tx
        .select({ id: chapters.id })
        .from(chapters)
        .where(eq(chapters.themeId, saved.id));
      await tx
        .update(lessons)
        .set({ position: sql`-${lessons.id}` })
        .where(
          and(inArray(lessons.chapterId, chapterIds), gt(lessons.position, 0)),
        );
      const intro = tx
        .select({ id: chapters.id })
        .from(chapters)
        .where(
          and(
            eq(chapters.themeId, saved.id),
            eq(chapters.slug, "introduction"),
          ),
        );
      await tx
        .update(lessons)
        .set({ chapterId: groups.find((g) => g.position === 1).id })
        .where(
          and(
            inArray(lessons.chapterId, intro),
            eq(lessons.slug, "role-du-systeme"),
          ),
        );
      entries = groups.flatMap((group) =>
        content
          .filter((l) => l.chapter === group.position)
          .map(
            (
              { slug, title, intro, diagram, labels, objectives, minutes },
              i,
            ) => ({
              slug,
              title,
              intro,
              diagram,
              labels,
              objectives,
              minutes,
              chapterId: group.id,
              position: i + 1,
            }),
          ),
      );
    }
    const units = await tx
      .insert(lessons)
      .values(entries)
      .onConflictDoUpdate({
        target: [lessons.chapterId, lessons.slug],
        set: excluded(
          "title",
          "intro",
          "minutes",
          "diagram",
          "labels",
          "objectives",
          "position",
        ),
      })
      .returning();
    const bySlug = new Map(content.map((l) => [l.slug, l]));
    const presentations = new Map();
    const data = units.flatMap((unit) =>
      bySlug.get(unit.slug).steps.map(({ presentation, ...step }) => {
        presentations.set(unit.id + "/" + step.position, presentation);
        return { ...step, lessonId: unit.id };
      }),
    );
    // Move the former quiz with its progress, leaving the other lessons untouched.
    const guided = units.filter((u) => bySlug.get(u.slug).steps.length === 7);
    const oldQuiz = tx
      .select({ id: stepPresentations.stepId })
      .from(stepPresentations)
      .where(sql`${stepPresentations.data}->'quiz' is not null`);
    for (const unit of guided) {
      const [last] = await tx
        .select({ id: steps.id })
        .from(steps)
        .where(and(eq(steps.lessonId, unit.id), eq(steps.position, 7)));
      if (!last)
        await tx
          .update(steps)
          .set({ position: 7 })
          .where(
            and(
              eq(steps.lessonId, unit.id),
              eq(steps.position, 4),
              inArray(steps.id, oldQuiz),
            ),
          );
    }
    // Keep superseded steps for historical progress, without crediting a new quiz.
    const existingQuizzes = tx
      .select({ id: stepPresentations.stepId })
      .from(stepPresentations)
      .where(sql`${stepPresentations.data}->'nodes' is not null`);
    if (!targetSlug)
      await tx
        .update(steps)
        .set({ position: sql`-${steps.id}` })
        .where(
          and(
            inArray(
              steps.lessonId,
              units.filter((u) => !guided.includes(u)).map((u) => u.id),
            ),
            or(
              gt(steps.position, 4),
              and(eq(steps.position, 4), notInArray(steps.id, existingQuizzes)),
            ),
          ),
        );
    const savedSteps = await tx
      .insert(steps)
      .values(data)
      .onConflictDoUpdate({
        target: [steps.lessonId, steps.position],
        set: excluded("title", "body", "headers", "rows", "note", "objective"),
      })
      .returning({
        id: steps.id,
        lessonId: steps.lessonId,
        position: steps.position,
      });
    await tx
      .insert(stepPresentations)
      .values(
        savedSteps.map((s) => ({
          stepId: s.id,
          data: presentations.get(s.lessonId + "/" + s.position),
        })),
      )
      .onConflictDoUpdate({
        target: stepPresentations.stepId,
        set: excluded("data"),
      });
    console.log(
      new Set(entries.map((e) => e.chapterId)).size,
      "chapitres,",
      units.length,
      "leçons,",
      savedSteps.length,
      "étapes",
    );
  });
} finally {
  await db.$client.end();
}
