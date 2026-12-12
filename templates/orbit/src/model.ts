export const lanes = ["To do", "In progress", "In review", "Done"];
export const people = ["Mia Chen", "Theo King", "Asha Rao", "Leo Park"];
export const tags = ["Design", "Engineering", "Marketing", "Research"];
export const levels = ["Low", "Medium", "High"];
export const days = Array.from({ length: 14 }, (_, i) => i + 7);
export type Task = {
  id: number;
  title: string;
  owner: number;
  lane: number;
  tag: number;
  priority: number;
  start: number;
  end: number;
  after?: number;
  art?: "waves" | "phone";
};

export const initial: Task[] = [
  {
    id: 128,
    title: "Prepare launch campaign",
    owner: 2,
    lane: 0,
    tag: 2,
    priority: 2,
    start: 13,
    end: 16,
    after: 125,
  },
  {
    id: 129,
    title: "Create social assets",
    owner: 0,
    lane: 0,
    tag: 0,
    priority: 1,
    start: 15,
    end: 17,
    art: "waves",
  },
  {
    id: 130,
    title: "Set up release monitoring",
    owner: 1,
    lane: 0,
    tag: 1,
    priority: 0,
    start: 17,
    end: 20,
    after: 126,
  },
  {
    id: 125,
    title: "Design onboarding screens",
    owner: 0,
    lane: 1,
    tag: 0,
    priority: 2,
    start: 10,
    end: 14,
    art: "phone",
    after: 122,
  },
  {
    id: 126,
    title: "Connect analytics events",
    owner: 1,
    lane: 1,
    tag: 1,
    priority: 1,
    start: 11,
    end: 15,
  },
  {
    id: 127,
    title: "Run usability sessions",
    owner: 3,
    lane: 1,
    tag: 3,
    priority: 1,
    start: 11,
    end: 13,
  },
  {
    id: 123,
    title: "Review App Store copy",
    owner: 2,
    lane: 2,
    tag: 2,
    priority: 1,
    start: 9,
    end: 12,
  },
  {
    id: 124,
    title: "Test sign-in flow",
    owner: 1,
    lane: 2,
    tag: 1,
    priority: 2,
    start: 10,
    end: 12,
  },
  {
    id: 121,
    title: "Refine colour tokens",
    owner: 0,
    lane: 2,
    tag: 0,
    priority: 0,
    start: 8,
    end: 11,
  },
  {
    id: 120,
    title: "Map user journeys",
    owner: 3,
    lane: 3,
    tag: 3,
    priority: 1,
    start: 7,
    end: 8,
  },
  {
    id: 122,
    title: "Finalise wireframes",
    owner: 0,
    lane: 3,
    tag: 0,
    priority: 2,
    start: 8,
    end: 9,
  },
  {
    id: 119,
    title: "Write release brief",
    owner: 2,
    lane: 3,
    tag: 2,
    priority: 0,
    start: 7,
    end: 7,
  },
];
export function dependency(task: Task, tasks: Task[]) {
  const parent = tasks.find((t) => t.id === task.after);
  return {
    parent,
    blocked: !!parent && parent.lane !== 3,
    conflict: !!parent && parent.end >= task.start,
  };
}
export function problem(task: Task, tasks: Task[]) {
  if (!task.title.trim()) return "Enter a task name.";
  if (task.end < task.start) return "Finish on or after the start date.";
  const { blocked, conflict } = dependency(task, tasks);
  if (task.lane === 3 && (blocked || conflict))
    return "Complete the prerequisite and clear any date conflict before marking this task done.";
  if (
    tasks.some(
      (t) =>
        t.after === task.id &&
        t.lane === 3 &&
        (task.lane !== 3 || task.end >= t.start),
    )
  )
    return "Reopen the completed follow-up task before changing its prerequisite.";
  return "";
}
export function dates(t: Task) {
  return t.start + (t.end === t.start ? "" : "–" + t.end) + " Sep";
}
