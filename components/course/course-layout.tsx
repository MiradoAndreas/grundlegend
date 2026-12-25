"use client";

import { useState, type ReactNode } from "react";
import { PanelsTopLeft, MonitorPlay } from "lucide-react";
import { Header } from "@/components/header";
import {
  Sidebar,
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import type { Course } from "@/lib/course";
import { Outline } from "./outline";

import { useMediaQuery } from "@/hooks/use-mobile";

export function CourseLayout({
  children,
  course,
  current,
  allowSolo = true,
}: {
  children: ReactNode;
  course: Course;
  current: number;
  allowSolo?: boolean;
}) {
  const [solo, setSolo] = useState(false);
  const compact = useMediaQuery("(max-width: 1260px)");
  // Each layout keeps its own preference when the viewport changes.
  const [wideOpen, setWideOpen] = useState(true);
  const [compactOpen, setCompactOpen] = useState(false);

  return (
    <TooltipProvider>
      <SidebarProvider
        className="course-layout flex-col"
        open={compact ? compactOpen : wideOpen}
        onOpenChange={compact ? setCompactOpen : setWideOpen}
      >
        <Header
          course
          menu={compact || !wideOpen ? <SidebarTrigger /> : undefined}
        />
        <div className="flex flex-1">
          <Sidebar collapsible="icon">
            <Outline course={course} current={current} />
          </Sidebar>
          <SidebarInset className="lesson-main" data-solo={allowSolo && solo}>
            {allowSolo && (
              <button
                type="button"
                className="solo-toggle"
                aria-pressed={solo}
                onClick={() => setSolo(!solo)}
              >
                {solo ? <PanelsTopLeft size={16} /> : <MonitorPlay size={16} />}
                {solo ? "Avec explications" : "Animation seule"}
              </button>
            )}
            {children}
          </SidebarInset>
        </div>
      </SidebarProvider>
    </TooltipProvider>
  );
}
