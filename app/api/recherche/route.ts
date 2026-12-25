import { and, eq, gt, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  themes as t,
  chapters as c,
  lessons as l,
  steps as s,
} from "@/lib/db/schema";
export async function GET(request: Request) {
  const input = new URL(request.url).searchParams.get("q") ?? "";
  const terms =
    input
      .slice(0, 100)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .match(/[a-z0-9]+/g) ?? [];
  const phrase = terms.join("-");
  const themes = await db
    .select({ title: t.title, slug: t.slug })
    .from(t)
    .where(and(...terms.map((term) => sql`${t.slug} like ${"%" + term + "%"}`)))
    .limit(30);
  const text = sql`translate(lower(concat_ws(' ',${t.slug},${c.slug},${c.title},${l.slug},${l.title},${l.intro},${s.title},${s.body},${s.note})), 'àâçéèêëîïôùûü','aaceeeeiiouuu')`;
  const results = terms.length
    ? await db
        .select({
          title: l.title,
          lesson: sql<string>`${t.title} || ' / ' || ${c.title}`,
          slug: t.slug,
          chapter: sql<string>`${c.slug} || '/' || ${l.slug}`,
        })
        .from(t)
        .innerJoin(c, eq(c.themeId, t.id))
        .innerJoin(l, eq(l.chapterId, c.id))
        .innerJoin(s, eq(s.lessonId, l.id))
        .where(
          and(
            gt(l.position, 0),
            gt(s.position, 0),
            ...terms.map((term) => sql`${text} like ${"%" + term + "%"}`),
          ),
        )
        .groupBy(t.id, c.id, l.id)
        .orderBy(
          sql`case when ${l.slug} = ${phrase} then 0 when ${l.slug} like ${"%" + phrase + "%"} then 1 when ${c.slug} = ${phrase} then 2 else 3 end`,
          c.position,
          l.position,
        )
        .limit(30)
    : [];
  return Response.json([
    ...themes.map((item) => ({
      ...item,
      lesson: "Thème complet",
      chapter: null,
    })),
    ...results,
  ]);
}
