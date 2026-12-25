import {
  jsonb,
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
export type SceneNode = {
  kind:
    | "app"
    | "kernel"
    | "ram"
    | "disk"
    | "cpu"
    | "queue"
    | "lock"
    | "stack"
    | "process"
    | "file"
    | "table"
    | "cores"
    | "timeline"
    | "cycle"
    | "grid"
    | "keyboard";
  label: string;
  value: string;
  goal: string;
  body: string;
};

export type StepPresentation = {
  detail?: string;
  question?: string;
  name: string;
  nodes: SceneNode[];
  focus: number;
  quiz?: { label: string; feedback: string; correct: boolean }[];
};

export const themes = pgTable("lessons", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  slug: text().unique().notNull(),
  title: text().notNull(),
  image: text().notNull(),
});

export const chapters = pgTable(
  "chapters",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    themeId: integer("lessonId")
      .notNull()
      .references(() => themes.id, { onDelete: "cascade" }),
    position: integer().notNull(),
    slug: text().notNull(),
    title: text().notNull(),
    objective: text().notNull(),
    content: text().array().notNull(),
    example: text().notNull(),
    image: text(),
  },
  (t) => [unique().on(t.themeId, t.slug), unique().on(t.themeId, t.position)],
);

export const completions = pgTable(
  "completions",
  {
    visitor: uuid().notNull(),
    chapterId: integer()
      .notNull()
      .references(() => chapters.id, { onDelete: "cascade" }),
    completedAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [primaryKey({ columns: [t.visitor, t.chapterId] })],
);

export const lessons = pgTable(
  "chapter_lessons",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    chapterId: integer()
      .notNull()
      .references(() => chapters.id, { onDelete: "cascade" }),
    slug: text().notNull(),
    title: text().notNull(),
    position: integer().notNull(),
    intro: text().notNull(),
    minutes: integer().notNull(),
    diagram: text().notNull(),
    labels: text().array().notNull(),
    objectives: text().array().notNull(),
  },
  (t) => [
    unique().on(t.chapterId, t.slug),
    unique().on(t.chapterId, t.position),
  ],
);

export const steps = pgTable(
  "lesson_steps",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    lessonId: integer()
      .notNull()
      .references(() => lessons.id, { onDelete: "cascade" }),
    position: integer().notNull(),
    title: text().notNull(),
    body: text().notNull(),
    headers: text().array().notNull(),
    rows: jsonb().$type<string[][]>().notNull(),
    note: text().notNull(),
    objective: integer().notNull(),
  },
  (t) => [unique().on(t.lessonId, t.position)],
);

export const stepPresentations = pgTable("lesson_step_presentations", {
  stepId: integer()
    .primaryKey()
    .references(() => steps.id, { onDelete: "cascade" }),
  data: jsonb().$type<StepPresentation>().notNull(),
});

export const progress = pgTable(
  "step_progress",
  {
    visitor: uuid().notNull(),
    stepId: integer()
      .notNull()
      .references(() => steps.id, { onDelete: "cascade" }),
    completedAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [primaryKey({ columns: [t.visitor, t.stepId] })],
);
