"use client";

import { useState, type ReactNode } from "react";
import { Header } from "@/components/header";
import {
  Sidebar,
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Outline } from "./outline";

import { useMediaQuery } from "@/hooks/use-mobile";

export function CourseLayout({ children }: { children: ReactNode }) {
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
        <Header course menu={<SidebarTrigger />} />
        <div className="flex flex-1">
          <Sidebar collapsible="icon">
            <Outline />
          </Sidebar>
          <SidebarInset className="lesson-main">{children}</SidebarInset>
        </div>
      </SidebarProvider>
    </TooltipProvider>
  );
}
