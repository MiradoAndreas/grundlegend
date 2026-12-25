import { setDefaultAutoSelectFamilyAttemptTimeout } from "node:net";
import { drizzle } from "drizzle-orm/node-postgres";
import { sql, eq } from "drizzle-orm";
import {
  themes,
  chapters,
  lessons,
  steps,
  stepPresentations,
  progress,
  completions,
} from "./schema.ts";
import chapterData from "./chapters.json" with { type: "json" };
import { introductionChapter, introductionLesson, introductionPresentations } from "./introduction.ts";
import { content } from "./content.mjs";

if (!process.env.DATABASE_URL) throw Error("DATABASE_URL manquante");
setDefaultAutoSelectFamilyAttemptTimeout(2500);
const db = drizzle(process.env.DATABASE_URL);
const excluded = (...fields) =>
  Object.fromEntries(
    fields.map((field) => [field, sql`excluded.${sql.identifier(field)}`]),
  );
const introductionOnly = process.argv.includes("--introduction-only");
const lessonEntries = [...content, introductionLesson];
const chapterEntries = introductionOnly ? [introductionChapter] : [
  introductionChapter,
  ...chapterData.map((entry, i) => ({ ...entry, position: i + 1 })),
];
try {
  await db.transaction(async (tx) => {
    const theme = {
      slug: "systemes-d-exploitation",
      title: "Systèmes d’exploitation",
      image: "processeur",
    };
    const [saved] = await tx
      .insert(themes)
      .values(theme)
      .onConflictDoUpdate({ target: themes.slug, set: theme })
      .returning();
    const allocationOnly = process.argv.includes("--allocation-only");
    const groups = allocationOnly
      ? await tx.select().from(chapters).where(eq(chapters.themeId, saved.id))
      : await tx
          .insert(chapters)
          .values(
            chapterEntries.map((entry) => ({
              ...entry,
              themeId: saved.id,
            })),
          )
          .onConflictDoUpdate({
            target: [chapters.themeId, chapters.slug],
            set: excluded(
              "title",
              "objective",
              "content",
              "example",
              "position",
            ),
          })
          .returning();

    const entries = groups.flatMap((group) =>
      lessonEntries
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
    const units = await tx
      .insert(lessons)
      .values(
        allocationOnly
          ? entries.filter((l) => l.slug === "allocation")
          : entries,
      )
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
    const data = units.flatMap((unit) => {
      const group = groups.find((g) => g.id === unit.chapterId);
      const item = lessonEntries.find(
        (l) => l.chapter === group.position && l.slug === unit.slug,
      );
      return item.steps.map((s) => ({ ...s, lessonId: unit.id }));
    });
    const savedSteps = await tx
      .insert(steps)
      .values(data)
      .onConflictDoUpdate({
        target: [steps.lessonId, steps.position],
        set: excluded("title", "body", "headers", "rows", "note", "objective"),
      })
      .returning({ id: steps.id, position: steps.position, lessonId: steps.lessonId });
    if (allocationOnly) return;
    const animated = units.find((unit) => unit.slug === introductionLesson.slug);
    if (animated) {
      await tx.insert(stepPresentations)
        .values(savedSteps.filter((step) => step.lessonId === animated.id)
          .map(({ id, position }) => ({
            stepId: id,
            data: introductionPresentations[position - 1],
          })))
        .onConflictDoUpdate({ target: stepPresentations.stepId, set: excluded("data") });
    }
    if (introductionOnly) return;
    // Carry forward chapter validations made before steps were introduced.
    await tx
      .insert(progress)
      .select(
        tx
          .select({
            visitor: completions.visitor,
            stepId: steps.id,
            completedAt: completions.completedAt,
          })
          .from(completions)
          .innerJoin(lessons, eq(lessons.chapterId, completions.chapterId))
          .innerJoin(steps, eq(steps.lessonId, lessons.id))
          .where(sql`true`),
      )
      .onConflictDoNothing();
    console.log(
      groups.length,
      "chapitres,",
      units.length,
      "leçons,",
      data.length,
      "étapes",
    );
  });
} finally {
  await db.$client.end();
}
