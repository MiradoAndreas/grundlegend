import assert from "node:assert/strict";
import test from "node:test";
import { content } from "./content.mjs";
import chapters from "./chapters.json" with { type: "json" };
import { readFileSync } from "node:fs";

test("55 leçons réparties dans les dix chapitres du plan", () => {
  assert.equal(chapters.length, 10);
  assert.equal(content.length, 55);
  assert.equal(new Set(content.map((l) => l.slug)).size, 55);
  assert.deepEqual(
    chapters.map((c, i) => {
      const group = content.filter((l) => l.chapter === i + 1);
      assert.deepEqual(
        c.content,
        group.map((l) => l.title),
      );
      return group.length;
    }),
    [8, 8, 5, 8, 9, 6, 4, 3, 2, 2],
  );
});
test("Chaque étape vise un composant illustré et un objectif de la leçon", () => {
  const source = readFileSync(
    new URL("../../components/visualization/hardware.tsx", import.meta.url),
    "utf8",
  );
  const kinds = new Set(
    [...source.matchAll(/case "([a-z]+)"/g)].map((m) => m[1]),
  );
  const scenes = new Set();
  for (const l of content) {
    assert.match(l.slug, /^[a-z0-9-]+$/);
    if (
      ["system-map", "motherboard", "interruptions", "boot", "modes"].includes(
        l.diagram,
      )
    ) {
      scenes.add(JSON.stringify(l.labels));
      assert.deepEqual(
        l.steps.map((s) => s.position),
        [1, 2, 3, 4, 5, 6, 7],
      );
      assert.deepEqual(
        l.steps.map((s) => s.objective),
        ["interruptions", "boot", "modes"].includes(l.diagram)
          ? [0, 1, 1, 2, 3, 4, 4]
          : l.diagram === "motherboard"
            ? [0, 1, 2, 3, 3, 4, 4]
            : [0, 1, 2, 3, 3, 3, 4],
      );
      assert.ok(
        l.steps.every((s) => s.presentation.detail && s.body && s.title),
      );
      assert.ok(l.steps.slice(0, 6).every((s) => !s.presentation.quiz));
      continue;
    }
    assert.equal(l.steps.length, 4);
    scenes.add(JSON.stringify(l.labels));
    for (const [i, s] of l.steps.entries()) {
      assert.equal(s.position, i + 1);
      assert.ok(l.objectives[s.objective]);
      const { nodes, focus } = s.presentation;
      assert.equal(focus, i);
      assert.equal(nodes.length, 3);
      assert.deepEqual(
        nodes.map((n) => n.label),
        l.labels,
      );
      assert.deepEqual(
        nodes.map((n) => [n.label, n.value]),
        s.rows,
      );
      assert.ok(
        nodes.every((n) => kinds.has(n.kind) && n.body && n.value && n.label),
        l.slug,
      );
      if (i < 3) {
        assert.equal(s.title, nodes[i].goal);
        assert.equal(s.body, nodes[i].body);
        assert.equal(s.presentation.quiz, undefined);
      }
    }
  }
  assert.equal(scenes.size, 55);
});
test("Chaque quiz possède deux choix distincts, un corrigé et une seule solution", () => {
  for (const l of content) {
    const s = l.steps.at(-1);
    assert.ok((s.presentation.question ?? s.body).endsWith("?"));
    const { quiz } = s.presentation;
    assert.equal(quiz.filter((q) => q.correct).length, 1);
    assert.equal(new Set(quiz.map((q) => q.label)).size, 2);
    assert.ok(quiz.every((q) => q.feedback.length > 20));
  }
});
test("Les trois politiques servent les mêmes charges de calcul", () => {
  const { nodes } = content.find((l) => l.slug === "fcfs-sjf-srtf").steps[0]
    .presentation;
  for (const node of nodes) {
    const times = { A: 0, B: 0, C: 0 };
    for (const [, job, ms] of node.value.matchAll(/([ABC])(\d+)/g))
      times[job] += Number(ms);
    assert.deepEqual(times, { A: 8, B: 4, C: 1 });
  }
});

test("La démonstration superpose une demande audio, un retour du disque et du calcul", async () => {
  const { flows, duration, slice } =
    await import("../../components/visualization/system/flow.ts");
  assert.equal(flows.length, content[0].steps.length);
  for (const event of flows.flat()) {
    assert.ok(
      event.at >= 0 &&
        event.seconds > 0 &&
        event.at + event.seconds <= duration,
    );
  }
  const active = flows[0].filter(
    ({ at, seconds }) => at <= 3.1 && at + seconds > 3.1,
  );
  assert.deepEqual(active.map((e) => e.label).sort(), [
    "P2",
    "données",
    "play()",
  ]);
  assert.equal(flows[3].length * slice, duration);
  assert.deepEqual(
    flows[3].map((e) => e.label),
    ["P1", "P2", "P3", "P1", "P2", "P3"],
  );
});

test("La carte mère garde sept cadrages et synchronise les opérations du bus", async () => {
  const { routes, duration, cameras, caption } =
    await import("../../components/visualization/computer/sequence.ts");
  const lesson = content.find((l) => l.slug === "ordinateur");
  assert.equal(lesson.diagram, "motherboard");
  assert.equal(routes.length, lesson.steps.length);
  assert.equal(cameras.length, lesson.steps.length);
  routes.forEach((events, i) => {
    const view = cameras[i].split(" ").map(Number);
    assert.equal(view.length, 4);
    assert.ok(view.every(Number.isFinite) && view[2] > 0 && view[3] > 0);
    assert.ok(caption(i + 1, 0));
    for (const event of events) {
      assert.ok(
        event.start >= 0 &&
          event.length > 0 &&
          event.start + event.length <= duration,
      );
      assert.ok(event.path.startsWith("M") && event.label);
    }
  });
  assert.deepEqual(
    routes[1].slice(0, 3).map((e) => e.label),
    ["adr 24", "lire", "42"],
  );
  const [, , data, irq, key] = routes[2];
  assert.ok(data.start + data.length <= irq.start);
  assert.ok(key.start < data.start + data.length);
  assert.equal(routes[4].at(-1).label, "succès");
  assert.equal(routes[6].at(-1).label, "OK");
});

test("Le clavier interrompt le compteur à 3 et l’éditeur complète Panda", async () => {
  const { shots, inspect, packets, wires } =
    await import("../../components/visualization/interruptions/sequence.ts");
  const lesson = content.find((l) => l.slug === "interruptions");
  assert.equal(lesson.diagram, "interruptions");
  assert.equal(shots.length, lesson.steps.length);
  assert.equal(shots[0].view, shots.at(-1).view);
  for (const { start, end, view } of shots) {
    assert.ok(start < end && inspect(start).caption && inspect(end).caption);
    assert.equal(view.split(" ").length, 4);
    assert.ok(packets.some((p) => p.at < end && p.end > start));
  }
  for (const packet of packets) {
    assert.ok(wires[packet.wire].startsWith("M"));
    assert.ok(packet.at < packet.end && packet.end <= shots[0].end);
  }
  const [key, signal, save, read, write, restore] = packets;
  assert.deepEqual(
    packets.map((p) => p.wire),
    ["key", "signal", "memory", "read", "display", "memory"],
  );
  assert.ok(packets.slice(1).every((p, i) => p.at >= packets[i].end));
  assert.ok(inspect(key.at).count < inspect(key.end).count);
  assert.equal(inspect(signal.at).pending, true);
  assert.equal(inspect(signal.end).paused, true);
  assert.equal(inspect(save.end).saved, true);
  assert.equal(inspect(read.end).pending, false);
  assert.equal(inspect(write.at).text, "Pand");
  assert.equal(inspect(write.end).text, "Panda");
  for (let i = 50; i < 126; i++) assert.equal(inspect(i / 10).count, 3);
  assert.equal(inspect(restore.end).paused, false);
  assert.equal(inspect(13).count, 4);
  assert.equal(inspect(14).count, 5);
  assert.equal(inspect(1).saved, false);
  assert.equal(inspect(1).text, "Pand");
  assert.ok(lesson.steps[6].presentation.question.includes("3 à 4"));
});

test("Le PC de Léa charge Linux avant la connexion et l’ouverture de session", async () => {
  const { inspect, shots, services, progress } =
    await import("../../components/visualization/demarrage/sequence.ts");
  const lesson = content.find((l) => l.slug === "demarrage");
  assert.equal(lesson.diagram, "boot");
  assert.equal(shots.length, lesson.steps.length);
  assert.deepEqual(shots.at(-1), shots[0]);
  for (const { view, start, end } of shots) {
    assert.match(view, /^-?\d+ -?\d+ \d+ \d+$/);
    assert.ok(start < end && inspect(start).caption !== inspect(end).caption);
  }
  assert.deepEqual(
    [0, 1, 3, 6, 10, 12, 15, 19].map((t) => inspect(t).stage),
    [
      "Arrêt",
      "Alimentation",
      "UEFI",
      "GRUB",
      "Noyau",
      "Services",
      "Connexion",
      "Bureau",
    ],
  );
  assert.deepEqual(
    [6, 7, 8, 9, 10].map((t) => inspect(t).blocks),
    [0, 1, 2, 3, 4],
  );
  assert.ok(
    services.every(
      ({ start, end }) =>
        progress(13.2, start, end) > 0 && progress(13.2, start, end) < 1,
    ),
  );
  assert.equal(inspect(15).desktop, false);
  assert.equal(inspect(18).dots, 6);
  assert.equal(inspect(19).desktop, true);
  assert.equal(inspect(0).powered, false);
  assert.equal(inspect(0).dots, 0);
  assert.match(
    lesson.steps[6].presentation.quiz.find((q) => q.correct).label,
    /GRUB/,
  );
});

test("Le dessin reprend après l’appel et s’arrête après la faute, le chronomètre continue", async () => {
  const { shots, inspect, paths, events } =
    await import("../../components/visualization/modes/sequence.ts");
  const lesson = content.find((l) => l.slug === "modes");
  assert.equal(lesson.diagram, "modes");
  assert.equal(shots.length, lesson.steps.length);
  assert.deepEqual(shots[0], shots.at(-1));
  for (const { view, start, end } of shots) {
    assert.match(view, /^-?\d+ -?\d+ \d+ \d+$/);
    assert.ok(start < end && inspect(start).caption !== inspect(end).caption);
  }
  for (const e of events) {
    assert.ok(paths[e.wire].startsWith("M"));
    assert.ok(e.start < e.end && e.end <= shots[0].end);
  }
  const [save, copy, reply, paint, trap, signal] = events;
  assert.equal(inspect(save.start).petals, 6);
  assert.equal(inspect(save.end).mode, "Noyau");
  assert.equal(inspect(copy.start).saved, false);
  assert.equal(inspect(copy.end).saved, true);
  assert.equal(inspect(reply.end).mode, "Utilisateur");
  assert.equal(inspect(paint.start).blocked, false);
  assert.equal(inspect(paint.end).blocked, true);
  assert.equal(inspect(trap.start).mode, "Noyau");
  assert.equal(inspect(signal.start).stopped, false);
  assert.equal(inspect(signal.end).stopped, true);
  assert.ok(inspect(17).seconds > inspect(signal.end).seconds);
  assert.ok(inspect(17).saved);
  assert.equal(inspect(1).petals, 2);
  assert.equal(inspect(1).stopped, false);
});
