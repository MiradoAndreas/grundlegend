import { cookies } from "next/headers";
import { and, eq, gt, sql } from "drizzle-orm";
import { db } from "./db";
import { themes, chapters, lessons, steps, progress } from "./db/schema";

export const cookieName = "grundlegend";
export async function visitor() {
  const id = (await cookies()).get(cookieName)?.value;
  return id && /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(id)
    ? id
    : null;
}

export async function catalog(slug?: string) {
  const visitorId = await visitor();
  const rows = await db
    .select({
      theme: themes,
      chapter: { id: chapters.id, title: chapters.title, slug: chapters.slug },
      lesson: { id: lessons.id, title: lessons.title, slug: lessons.slug },
      stepId: steps.id,
      position: steps.position,
      completedAt: progress.completedAt,
    })
    .from(themes)
    .innerJoin(chapters, eq(chapters.themeId, themes.id))
    .innerJoin(lessons, eq(lessons.chapterId, chapters.id))
    .innerJoin(steps, eq(steps.lessonId, lessons.id))
    .leftJoin(
      progress,
      and(
        eq(progress.stepId, steps.id),
        sql`${progress.visitor} = ${visitorId}`,
      ),
    )
    .where(
      and(
        gt(lessons.position, 0),
        gt(steps.position, 0),
        slug ? eq(themes.slug, slug) : undefined,
      ),
    )
    .orderBy(themes.id, chapters.position, lessons.position, steps.position);
  return [...Map.groupBy(rows, (r) => r.theme.id).values()].map((group) => {
    const theme = group[0].theme;
    const chapters = [...Map.groupBy(group, (r) => r.chapter.id).values()].map(
      (items) => {
        const chapter = items[0].chapter;
        const lessons = [
          ...Map.groupBy(items, (r) => r.lesson.id).values(),
        ].map((parts) => {
          const lesson = parts[0].lesson;
          const path = ["/lecon", theme.slug, chapter.slug, lesson.slug].join(
            "/",
          );
          const steps = parts.map(({ position, stepId, completedAt }) => ({
            position,
            id: stepId,
            done: !!completedAt,
            path: path + "?etape=" + position,
          }));
          const first = steps.find((s) => !s.done);
          return {
            ...lesson,
            steps,
            done: !first,
            path: (first ?? steps[0]).path,
          };
        });
        const first = lessons.find((l) => !l.done);
        return {
          ...chapter,
          lessons,
          done: !first,
          path: (first ?? lessons[0]).path,
        };
      },
    );
    const units = chapters.flatMap((c) => c.lessons);
    const count = group.filter((r) => r.completedAt).length;
    const latest = group
      .filter((r) => r.completedAt)
      .sort((a, b) => Number(b.completedAt) - Number(a.completedAt))[0];
    const resume =
      units.find((l) => l.id === latest?.lesson.id && !l.done) ??
      units.find((l) => !l.done) ??
      units[0];
    return {
      ...theme,
      chapters,
      resume,
      count,
      total: group.length,
      percent:
        count === group.length
          ? 100
          : Math.min(99, Math.round((100 * count) / group.length)),
    };
  });
}
export type Course = Awaited<ReturnType<typeof catalog>>[number];
