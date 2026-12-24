import assert from "node:assert/strict";
import test from "node:test";
import { content } from "./content.mjs";
import chapters from "./chapters.json" with { type: "json" };

test("Chaque chapitre contient plusieurs leçons accessibles par slug", () => {
  chapters.forEach((chapter, i) => {
    const group = content.filter((l) => l.chapter === i + 1);
    assert.ok(group.length >= 2, chapter.title);
    assert.equal(new Set(group.map((l) => l.slug)).size, group.length);
  });
});
test("Chaque leçon possède un schéma distinct et des étapes avec tableaux et objectifs", () => {
  const illustrations = new Set();
  for (const lesson of content) {
    assert.match(lesson.slug, /^[a-z0-9-]+$/);
    assert.ok(lesson.steps.length >= 2);
    illustrations.add(JSON.stringify([lesson.diagram, lesson.labels]));
    for (const [i, step] of lesson.steps.entries()) {
      assert.equal(step.position, i + 1);
      assert.ok(lesson.objectives[step.objective]);
      assert.ok(step.body && step.note && step.title);
      assert.ok(step.rows.length > 0);
      for (const row of step.rows)
        assert.equal(row.length, step.headers.length);
    }
    lesson.objectives.forEach((_, i) =>
      assert.ok(lesson.steps.some((s) => s.objective === i)),
    );
  }
  assert.equal(illustrations.size, content.length);
});

test("Chaque leçon se termine par une question et une correction", async () => {
  const { practice } = await import("../../components/course/practice.ts");
  for (const lesson of content) {
    const [question, answer] = practice[lesson.slug] ?? [];
    assert.ok(question?.endsWith("?"), lesson.slug);
    assert.ok(answer?.trim(), lesson.slug);
  }
});

test("La chaîne et la FAT conduisent aux mêmes blocs que l’index", () => {
  const allocation = content.find((lesson) => lesson.slug === "allocation");
  assert.equal(allocation.steps.length, 7);
  const [, , chain, fat, index] = allocation.steps;
  assert.deepEqual(chain.rows, fat.rows);
  const addresses = index.rows.map((row) => row[1]);
  assert.deepEqual(
    chain.rows,
    addresses.map((address, i) => [address, addresses[i + 1] ?? "Fin"]),
  );
});

test("Toutes les étapes ont un cadrage distinct dans la leçon et des mouvements rejouables", async () => {
  const { storyboard } = await import("../../components/course/storyboard.ts");
  for (const lesson of content) {
    const shots = new Set();
    for (const step of lesson.steps) {
      const story = storyboard(lesson.slug, step.position);
      const name = lesson.slug + "/" + step.position;
      assert.ok(story.caption, name);
      assert.ok(story.shot.every(Number.isFinite), name);
      shots.add(story.shot.join(","));
      const [start, stop] = story.focus;
      assert.ok(0 < start && start < stop && stop < 1, name);
      assert.ok(
        story.parts.some((p) => p.frames.length > 1),
        name,
      );
      for (const { frames, payload, label } of story.parts) {
        if (payload) assert.ok(label.trim(), name);
        let previous = 0;
        for (const { at, point, scale } of frames) {
          assert.ok(previous <= at && at <= 1, name);
          assert.ok(point.every(Number.isFinite) && scale >= 0, name);
          previous = at;
        }
      }
    }
    assert.equal(shots.size, lesson.steps.length, lesson.slug);
  }
});

test("Chaque étape a une explication et un trajet animé valide", async () => {
  const { sequences } =
    await import("../../components/visualization/sequences.ts");
  const details = new Set();
  assert.deepEqual(
    Object.keys(sequences).sort(),
    content.map((l) => l.slug).sort(),
  );
  for (const lesson of content) {
    const scenes = sequences[lesson.slug];
    assert.equal(scenes.length, lesson.steps.length, lesson.slug);
    for (const [index, { detail, stations }] of scenes.entries()) {
      const name = lesson.slug + "/" + (index + 1);
      assert.ok(detail.trim() && !details.has(detail), name);
      details.add(detail);
      assert.ok(stations.length >= 3 && stations.length <= 4, name);
      const touched = new Set();
      stations.forEach(([, label, message, target], i) => {
        assert.ok(label.trim(), name);
        if (!message) return;
        const to = target ?? i + 1;
        assert.ok(stations[to] && to !== i && message.trim(), name);
        touched.add(i);
        touched.add(to);
      });
      // A waiting queue may be visible without receiving any CPU time.
      assert.ok(touched.size >= 2, name);
    }
  }
});

test("Les changements de focus visent des objets présents dans chaque scène", async () => {
  const { attention } =
    await import("../../components/visualization/attention.ts");
  const { storyboard } = await import("../../components/course/storyboard.ts");
  for (const l of content)
    for (const step of l.steps) {
      const parts = storyboard(l.slug, step.position).parts;
      let last = -1;
      for (const [t, ...names] of attention(l.slug, step.position)) {
        assert.ok(t > last && t <= 1);
        last = t;
        for (const label of names)
          assert.ok(
            parts.some((p) => !p.payload && p.label === label),
            l.slug + "/" + step.position + " " + label,
          );
      }
    }
});
