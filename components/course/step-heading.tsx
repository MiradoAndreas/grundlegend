"use client";
import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
gsap.registerPlugin(useGSAP);
export function StepHeading({
  children,
  stepId,
}: {
  children: React.ReactNode;
  stepId: number;
}) {
  const container = useRef<HTMLDivElement>(null);
  const height = useRef(0);
  useGSAP(
    () => {
      const el = container.current!;
      const target = el.getBoundingClientRect().height;
      if (
        height.current &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        gsap.fromTo(
          el,
          { height: height.current },
          {
            height: target,
            duration: 0.48,
            ease: "power2.inOut",
            clearProps: "height",
          },
        );
        gsap.fromTo(
          el.querySelectorAll("h1,p"),
          { opacity: 0.3, y: 5 },
          { opacity: 1, y: 0, duration: 0.36, clearProps: "opacity,transform" },
        );
      }
      height.current = target;
      const observer = new ResizeObserver(() => {
        height.current = el.getBoundingClientRect().height;
      });
      observer.observe(el);
      return () => observer.disconnect();
    },
    { scope: container, dependencies: [stepId], revertOnUpdate: true },
  );
  return (
    <div className="overflow-clip px-5" ref={container}>
      {children}
    </div>
  );
}
