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
const chapters = [
  ["Fondamentaux", ""],
  ["Processus et threads", ""],
  ["Ordonnancement", "3/5"],
  ["Concurrence", "0/8"],
  ["Mémoire", "0/9"],
  ["Entrées et sorties", "0/6"],
  ["Systèmes de fichiers", "0/4"],
  ["Protection et sécurité", "0/3"],
  ["Virtualisation", "0/2"],
  ["Synthèse", "0/2"],
];
const lessons = [
  "Bases de l’ordonnancement",
  "FCFS, SJF et SRTF",
  "Tourniquet et priorité",
  "Files multiniveaux à rétroaction",
  "Ordonnancement multicœur",
];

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

export function Outline() {
  const { isMobile, state, setOpen } = useSidebar();
  if (!isMobile && state === "collapsed") {
    return (
      <SidebarContent className="compact-outline">
        <nav aria-label="Chapitres du cours">
          <SidebarMenu className="items-center gap-3">
            {chapters.map(([name], i) => (
              <SidebarMenuItem key={name}>
                <SidebarMenuButton
                  className="justify-center"
                  aria-label={name}
                  tooltip={name}
                  isActive={i === 2}
                  onClick={() => setOpen(true)}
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
            Systèmes d’exploitation
          </h2>
          <ol>
            {chapters.map(([name, count], i) => (
              <li key={name}>
                <div
                  className="flex h-11 items-center gap-2 text-[15px] font-semibold aria-current:text-primary"
                  aria-current={i === 2}
                >
                  {i === 2 ? (
                    <ChevronDown size={14} />
                  ) : (
                    <ChevronRight size={14} className="text-muted-foreground" />
                  )}
                  {String(i + 1).padStart(2, "0")}. {name}
                  <span className="ml-auto text-[13px] font-medium text-muted-foreground">
                    {count || <Check size={16} className="text-success" />}
                  </span>
                </div>
                {i === 2 && (
                  <ol className="ml-3">
                    {lessons.map((title, j) => (
                      <li
                        key={title}
                        className="lesson-name"
                        aria-current={j === 3 ? "step" : undefined}
                      >
                        <Status
                          state={
                            j < 3 ? "done" : j === 3 ? "current" : "pending"
                          }
                        />
                        {title}
                      </li>
                    ))}
                  </ol>
                )}
              </li>
            ))}
          </ol>
          <div className="mt-auto flex items-center gap-3.5 text-sm font-medium">
            19 / 55{" "}
            <Progress
              className="w-[132px]"
              value={35}
              aria-label="Avancement du cours"
            />
            <span className="text-muted-foreground">35 %</span>
          </div>
        </aside>
      </SidebarContent>
    </>
  );
}
