"use client";

import { computer, connections, type Device } from "@/components/visualization/computer";
import { Stage, type Scene } from "@/components/visualization/engine";

export function ComputerScene({
  scene,
  caption,
}: {
  scene: Scene<Device>;
  caption: string;
}) {
  return (
    <div className=" mx-auto w-full max-w-[min(80vh,790px)] px-5">
      <Stage entities={computer} links={connections} scene={scene} description={caption} />
      <div className="flex items-center gap-3 text-sm text-muted-foreground">
        <span className="size-2 shrink-0 rounded-full bg-primary" />
        <p className="mr-auto">{caption}</p>
      </div>
    </div>
  );
}
