import { useState } from "react";
import { Check, ChevronDown, ChevronRight } from "lucide-react";
import {
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { Progress } from "@/components/ui/progress";
import Link from "next/link";
import type { Course } from "@/lib/course";
export function Status({ state }: { state: "done" | "current" | "pending" }) {
  return (
    <span
      className="status"
      data-state={state}
      aria-label={
        { done: "Terminé", current: "En cours", pending: "À faire" }[state]
      }
    >
      {state === "done" && <Check size={12} />}
    </span>
  );
}

export function Outline({
  course,
  current,
}: {
  course: Course;
  current: number;
}) {
  const { chapters, percent } = course;
  const { isMobile, state, setOpenMobile } = useSidebar();
  const active = chapters.find((c) =>
    c.lessons.some((l) => l.id === current),
  )?.id;
  const [open, setOpen] = useState(active);
  const units = chapters.flatMap((c) => c.lessons);
  if (!isMobile && state === "collapsed") {
    return (
      <SidebarContent className="compact-outline">
        <nav aria-label="Chapitres du cours">
          <SidebarMenu className="items-center gap-3">
            {chapters.map(({ title: name, path, id }, i) => (
              <SidebarMenuItem key={name}>
                <SidebarMenuButton
                  className="justify-center"
                  aria-label={name}
                  tooltip={name}
                  isActive={id === active}
                  render={<Link href={path} />}
                >
                  {String(i + 1).padStart(2, "0")}
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </nav>
      </SidebarContent>
    );
  }
  return (
    <>
      {isMobile && (
        <SidebarHeader className="flex-row items-center justify-between px-4 pt-3">
          <p className="eyebrow">Plan du cours</p>
          <SidebarTrigger />
        </SidebarHeader>
      )}
      <SidebarContent>
        <aside className="outline-panel">
          {!isMobile && <p className="eyebrow">Plan du cours</p>}
          <h2 className="mt-1.5 mb-[26px] text-xl font-semibold tracking-[-.035em]">
            {course.title}
          </h2>
          <ol>
            {chapters.map(({ id, title, lessons, done }, i) => (
              <li key={id}>
                <button
                  type="button"
                  aria-expanded={open === id}
                  onClick={() => setOpen(open === id ? undefined : id)}
                  className="flex w-full h-11 items-center gap-2 text-[15px] font-semibold aria-expanded:text-primary cursor-pointer"
                >
                  {open === id ? (
                    <ChevronDown size={14} />
                  ) : (
                    <ChevronRight size={14} className="text-muted-foreground" />
                  )}
                  {String(i + 1).padStart(2, "0")}. {title}
                  <span className="ml-auto text-[13px] font-medium text-muted-foreground">
                    {done ? (
                      <Check
                        size={16}
                        aria-label="Terminé"
                        className="text-success"
                      />
                    ) : (
                      lessons.filter((l) => l.done).length +
                      "/" +
                      lessons.length
                    )}
                  </span>
                </button>
                {open === id && (
                  <ol className="ml-3">
                    {lessons.map((l) => (
                      <li key={l.id}>
                        <Link
                          href={l.path}
                          prefetch={false}
                          onClick={() => setOpenMobile(false)}
                          className="lesson-name"
                          aria-current={l.id === current ? "step" : undefined}
                        >
                          <Status
                            state={
                              l.done
                                ? "done"
                                : l.id === current
                                  ? "current"
                                  : "pending"
                            }
                          />
                          {l.title}
                        </Link>
                      </li>
                    ))}
                  </ol>
                )}
              </li>
            ))}
          </ol>
          <div className="mt-auto flex items-center gap-3.5 text-sm font-medium">
            {units.filter((c) => c.done).length} / {units.length}{" "}
            <Progress
              className="w-[132px]"
              value={percent}
              aria-label="Avancement du cours"
            />
            <span className="text-muted-foreground">{percent} %</span>
          </div>
        </aside>
      </SidebarContent>
    </>
  );
}
