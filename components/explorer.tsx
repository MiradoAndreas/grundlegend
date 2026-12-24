import Image from "next/image";
import Link from "next/link";
import { Play } from "lucide-react";
import { Header } from "./header";
import { Progress } from "./ui/progress";
import { buttonVariants } from "./ui/button";
import { catalog } from "@/lib/course";

export async function Explorer() {
  const courses = await catalog();
  return (
    <>
      <Header />
      <main className="mx-auto flex w-[92%] max-w-[1224px] flex-col gap-6 py-9">
        <h1 className="text-3xl font-semibold tracking-tight">
          Explorer les thèmes
        </h1>
        {!courses.length && <p>Aucune leçon disponible.</p>}
        {courses.map((course) => {
          const count = course.count;
          const finished = count === course.total;
          return (
            <section key={course.id} className="resume">
              <div className="p-5 sm:px-8 sm:py-[26px]">
                <p className="eyebrow">
                  {finished ? "Terminé" : count ? "En cours" : "À découvrir"} ·{" "}
                  {count} / {course.total} étapes
                </p>
                <h2 className="mt-1.5 text-[clamp(26px,3vw,34px)] leading-tight font-bold tracking-[-.04em]">
                  {course.title}
                </h2>
                <p className="mt-1 text-lg text-subtle">
                  {course.resume.title}
                  {course.slug === "systemes-d-exploitation" && (
                    <Link
                      href="/lecon/introduction"
                      className="mt-2 block text-base text-primary hover:underline"
                    >
                      Introduction animée · Qu’est-ce qu’un système
                      d’exploitation ?
                    </Link>
                  )}
                </p>
                <div className="mt-5 flex items-center gap-3 whitespace-nowrap text-sm">
                  <Link
                    className={buttonVariants({ size: "lg" })}
                    href={course.resume.path}
                  >
                    {finished ? "Réviser" : count ? "Reprendre" : "Commencer"}
                    <Play />
                  </Link>
                  <Progress
                    value={course.percent}
                    aria-label="Progression"
                    className="w-42 min-w-0 shrink"
                  />
                  {course.percent} %
                </div>
              </div>
              <Image
                unoptimized
                priority
                src={"/illustrations/" + course.image + ".png"}
                width={552}
                height={218}
                alt=""
              />
            </section>
          );
        })}
        <p className="text-sm text-muted-foreground">
          Chaque clic sur « Suivant » valide une étape. Votre progression est
          liée à ce navigateur.
        </p>
      </main>
    </>
  );
}
