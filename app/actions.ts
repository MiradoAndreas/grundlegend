"use server";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { progress } from "@/lib/db/schema";
import { visitor, cookieName, catalog } from "@/lib/course";

export async function advance(slug: string, stepId: number) {
  if (typeof slug !== "string" || !slug || !Number.isSafeInteger(stepId))
    throw Error("Étape invalide");
  const [course] = await catalog(slug);
  const sequence = course?.chapters.flatMap((c) =>
    c.lessons.flatMap((l) => l.steps),
  );
  const index = sequence?.findIndex((s) => s.id === stepId);
  if (!sequence || index < 0) throw Error("Étape inconnue");
  const id = (await visitor()) ?? crypto.randomUUID();
  await db
    .insert(progress)
    .values({ visitor: id, stepId })
    .onConflictDoNothing();
  (await cookies()).set(cookieName, id, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 31536000,
    secure: process.env.NODE_ENV === "production",
  });
  revalidatePath("/", "layout");
  return (
    sequence[index + 1]?.path ??
    sequence.find((s) => !s.done && s.id !== stepId)?.path ??
    "/"
  );
}
