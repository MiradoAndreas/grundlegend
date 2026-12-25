"use client";
import { useContext, useId, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { Keyboard, Counter, Controller, Editor, Processor } from "./machine";
import { SetTime } from "./guide";
import { inspect, packets, shots, wires } from "./sequence";
import "../system/system.css";

gsap.registerPlugin(useGSAP);
const tones = {
  key: "#94dac0",
  read: "#94dac0",
  display: "#94dac0",
  signal: "#ffae70",
  memory: "#fac981",
};
export function InterruptScene({ step }: { step: number }) {
  const root = useRef<HTMLDivElement>(null),
    camera = useRef<SVGSVGElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const id = useId();
  const publish = useContext(SetTime);
  const [playing, setPlaying] = useState(false);
  const slider = useRef<HTMLInputElement>(null);
  const [time, setTime] = useState(0);
  const shot = shots[step - 1];
  const frame = inspect(time);
  const wide = step === 1 || step === 7;
  const duration = wide ? 15 : 7;
  useGSAP(
    () => {
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const svg = camera.current!;
      const tween = gsap.to(svg, {
        attr: { viewBox: shot.view },
        duration: reduced ? 0 : 0.85,
        ease: "power3.inOut",
        overwrite: true,
      });
      return () => {
        tween.kill();
      };
    },
    { scope: root, dependencies: [shot] },
  );
  useGSAP(
    () => {
      const clock = { t: shot.start };
      const paths = Array.from(
        root.current!.querySelectorAll<SVGPathElement>("[data-wire]"),
      );
      const badges = Array.from(
        root.current!.querySelectorAll<SVGGElement>("[data-message]"),
      );
      const messages = packets.map((packet, i) => {
        const path = paths.find((p) => p.dataset.wire === packet.wire)!;
        return {
          packet,
          path,
          badge: badges[i],
          length: path.getTotalLength(),
        };
      });
      const q = gsap.utils.selector(root);
      const key = q("[data-key]")[0],
        arrow = q("[data-arrow]")[0],
        contact = q("[data-contact]")[0],
        bookmark = q("[data-bookmark]")[0],
        caret = q("[data-caret]")[0],
        leds = q("[data-led]");
      const clamp = gsap.utils.clamp(0, 1);
      function draw() {
        const t = clock.t;
        const press = clamp((t - 1.6) / 0.4) * clamp((3.1 - t) / 0.4);
        contact?.setAttribute("transform", `translate(0 ${22 * press})`);
        key.setAttribute("transform", `translate(0 ${6 * press})`);
        arrow.setAttribute("opacity", String(clamp((2.5 - t) * 3)));
        arrow.setAttribute("transform", `translate(0 ${16 * press})`);
        const mark = clamp((t - 6) * 2) * clamp((12.6 - t) * 2);
        bookmark.setAttribute("opacity", String(mark));
        bookmark.setAttribute("transform", `translate(0 ${(mark - 1) * 20})`);
        caret.setAttribute("opacity", String(t % 1 < 0.7 ? 1 : 0.15));
        leds.forEach((led, i) =>
          led.setAttribute(
            "fill",
            Math.floor(t * 5) % 3 === i ? "#fff8c7" : "#71554a",
          ),
        );
        const tick = Math.floor(t * 10) / 10;
        setTime(tick);
        publish(tick);
        if (slider.current)
          slider.current.value = String(
            (1000 * (t - shot.start)) / (shot.end - shot.start),
          );
        for (const { packet, path, badge, length } of messages) {
          const f = (t - packet.at) / (packet.end - packet.at);
          const visible = f >= 0 && f < 1;
          badge.setAttribute(
            "opacity",
            visible ? String(Math.min(1, 10 * f, 10 * (1 - f))) : "0",
          );
          if (visible) {
            const p = path.getPointAtLength(
              length * ("reverse" in packet ? 1 - f : f),
            );
            badge.setAttribute("transform", `translate(${p.x} ${p.y})`);
          }
        }
      }
      const tl = gsap.timeline({ paused: true, repeat: -1, onUpdate: draw });
      timeline.current = tl;
      tl.to(clock, { t: shot.end, duration, ease: "none" });
      draw();
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) tl.progress(0.55);
      else tl.play();
      setPlaying(!reduced);
    },
    {
      scope: root,
      dependencies: [shot, duration, publish],
      revertOnUpdate: true,
    },
  );
  const active = {
    key: wide || step === 2,
    signal: wide || step === 3,
    read: wide || step === 5,
    memory: step !== 2,
    display: wide || step === 6,
  };
  return (
    <div className="system-scene" ref={root}>
      <svg
        ref={camera}
        viewBox={shots[0].view}
        className="system-view"
        aria-label="La touche A complète le mot Panda pendant une pause du compteur"
        fill="#332a24"
        stroke="#483a31"
        strokeWidth="1.3"
        strokeLinejoin="round"
      >
        <defs>
          <pattern
            id={id}
            width="56"
            height="31.36"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M0 0L56 31.36M0 31.36L56 0"
              stroke="#f3d7c5"
              opacity=".065"
            />
          </pattern>
        </defs>
        <rect
          x="-200"
          y="-120"
          width="1200"
          height="800"
          fill={`url(#${id})`}
          stroke="none"
        />
        {Object.entries(wires).map(([key, d]) => {
          const wire = key as keyof typeof wires;
          return (
            <g
              key={wire}
              opacity={active[wire] ? 1 : 0}
              fill="none"
              strokeLinecap="round"
            >
              <path d={d} strokeWidth="11" stroke="#59483e" />
              <path
                data-wire={key}
                d={d}
                stroke={tones[wire]}
                strokeWidth="5"
              />
            </g>
          );
        })}

        <g opacity={step !== 2 ? 1 : 0}>
          <Counter frame={frame} />
          <Processor frame={frame} />
        </g>
        <g opacity={step !== 4 && step !== 6 ? 1 : 0}>
          <Controller pending={frame.pending} />
        </g>
        <g opacity={active.display ? 1 : 0}>
          <Editor text={frame.text} />
        </g>
        <g opacity={active.key ? 1 : 0}>
          <Keyboard />
        </g>
        {step === 2 && (
          <g transform="translate(300 164)">
            <path
              d="M-163 118L-82 33H-53"
              stroke="#e8c9ac"
              strokeDasharray="5 4"
              fill="none"
            />
            <circle r="72" fill="#322b26" stroke="#e8c9ac" strokeWidth="2" />
            <path
              d="M-58 34H-9M9 34H58"
              stroke={time >= 2 && time < 2.7 ? "#8be8be" : "#c8996d"}
              strokeWidth="7"
            />
            <g data-contact="">
              <path d="M-8 -19H8V8H-8Z" fill="#dfc7ae" />
              <rect
                x="-33"
                y="-50"
                width="66"
                height="35"
                rx="7"
                fill="#ffa86d"
              />
              <text
                y="-24"
                fontWeight="700"
                textAnchor="middle"
                fontSize="24"
                stroke="none"
              >
                A
              </text>
              <path d="M-23 11H23" stroke="#ffd899" strokeWidth="7" />
            </g>
          </g>
        )}
        {step === 4 && (
          <g transform="translate(353 126)">
            <text x="24" y="6" fontSize="18" fill="#ffdaac" stroke="none">
              {frame.saved ? "Puis 3 + 1" : ""}
            </text>
          </g>
        )}
        {packets.map((packet) => (
          <g key={packet.at} opacity={active[packet.wire] ? 1 : 0}>
            <g data-message="" opacity="0">
              <circle
                r="23"
                fill={tones[packet.wire]}
                opacity=".25"
                stroke="none"
              />
              <circle
                r="17"
                fill={tones[packet.wire]}
                stroke="#fff2cf"
                strokeWidth="1.6"
              />
              {packet.wire === "signal" ? (
                <path d="M4 -13L-9 2H-2L-5 13L9 -3H2Z" />
              ) : (
                <text
                  textAnchor="middle"
                  y="8"
                  fontWeight="700"
                  fontSize="24"
                  stroke="none"
                >
                  {packet.label}
                </text>
              )}
            </g>
          </g>
        ))}
      </svg>
      <div className="system-controls">
        <button
          aria-label={playing ? "Pause" : "Lecture"}
          onClick={() => {
            timeline.current?.paused(playing);
            setPlaying(!playing);
          }}
        >
          {playing ? <Pause /> : <Play />}
        </button>
        <input
          type="range"
          aria-label="Position dans la démonstration"
          min="0"
          max="1000"
          ref={slider}
          defaultValue="0"
          onChange={(e) => {
            timeline.current?.pause().progress(Number(e.target.value) / 1000);
            setPlaying(false);
          }}
        />
        <button
          aria-label="Rejouer"
          onClick={() => {
            timeline.current?.restart();
            setPlaying(true);
          }}
        >
          <RotateCcw />
        </button>
      </div>
      <p>{frame.caption}</p>
    </div>
  );
}
