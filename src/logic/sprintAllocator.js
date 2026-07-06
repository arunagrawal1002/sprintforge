// Sprint Allocator — last component in the logic layer. Full spec:
// docs/SKILL_sprint.md.
//
// Receives only in-scope tasks (Won't Have stories/sub-tasks are filtered
// out by the caller before this runs - docs/SKILL_priority.md, "Won't
// Have Handling": never allocated to any sprint).
import { SPRINT_OVERFLOW_MULTIPLE } from './constants';

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function addDays(date, days) {
  const d = new Date(date);
  d.setUTCDate(d.getUTCDate() + days);
  return d;
}

function toISODate(date) {
  return date.toISOString().slice(0, 10);
}

function formatShort(date) {
  return `${date.getUTCDate()} ${MONTH_NAMES[date.getUTCMonth()]}`;
}

// Union-Find over depends_on edges — groups dependency-connected tasks
// into chains. Handles simple linear chains (the doc's examples) and
// branching (two tasks depending on the same prerequisite) alike.
function buildChains(tasks) {
  const parent = new Map(tasks.map((t) => [t.id, t.id]));
  function find(id) {
    while (parent.get(id) !== id) {
      parent.set(id, parent.get(parent.get(id)));
      id = parent.get(id);
    }
    return id;
  }
  function union(a, b) {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) parent.set(ra, rb);
  }

  for (const t of tasks) {
    if (t.depends_on) union(t.id, t.depends_on);
  }

  const groups = new Map();
  for (const t of tasks) {
    const root = find(t.id);
    if (!groups.has(root)) groups.set(root, []);
    groups.get(root).push(t);
  }

  return [...groups.values()].map((groupTasks) => ({
    tasks: [...groupTasks].sort((a, b) => a.order - b.order),
    totalSp: groupTasks.reduce((sum, t) => sum + t.story_points, 0),
    leadTask: groupTasks.find((t) => !t.depends_on) || groupTasks[0],
  }));
}

const PRIORITY_RANK = { P1: 0, P2: 1, P3: 2 };

// tasks: in-scope tasks with { id, story_points, order, depends_on, priority }
// sprintCapacity: SP per sprint. sprintDurationWeeks: length of one sprint.
export function allocateSprints(tasks, { sprintCapacity, sprintDurationWeeks, today = new Date() }) {
  if (tasks.length === 0) {
    return { sprint_count: 0, sprints: [], warnings: [] };
  }

  const chains = buildChains(tasks).sort((a, b) => {
    const rankDiff = (PRIORITY_RANK[a.leadTask.priority] ?? 2) - (PRIORITY_RANK[b.leadTask.priority] ?? 2);
    if (rankDiff !== 0) return rankDiff;
    return b.totalSp - a.totalSp; // heavier chains first within the same tier
  });

  const pointers = chains.map(() => 0);
  const sprintsBuckets = []; // [{ sp, tasks: [] }]
  let currentSp = 0;
  let currentTasks = [];

  function closeSprint() {
    sprintsBuckets.push({ sp: currentSp, tasks: currentTasks });
    currentSp = 0;
    currentTasks = [];
  }

  const totalTasks = tasks.length;
  let placed = 0;
  let guard = 0;

  while (placed < totalTasks) {
    guard += 1;
    if (guard > totalTasks * chains.length + 10) break; // safety valve, should never trigger

    let progressed = false;

    for (let i = 0; i < chains.length; i += 1) {
      const chain = chains[i];
      const pointer = pointers[i];
      if (pointer >= chain.tasks.length) continue;

      const task = chain.tasks[pointer];
      const fitsCurrentSprint = task.story_points <= sprintCapacity - currentSp;
      const sprintIsEmpty = currentSp === 0;

      if (fitsCurrentSprint || sprintIsEmpty) {
        currentTasks.push(task);
        currentSp += task.story_points;
        pointers[i] += 1;
        placed += 1;
        progressed = true;
      }
    }

    if (!progressed) {
      // Nothing fit in the remaining space of the current sprint - close
      // it and start a fresh one; capacity resets so blocked tasks can
      // now be placed.
      closeSprint();
    }
  }

  if (currentTasks.length > 0) closeSprint();

  const durationDays = sprintDurationWeeks * 7;
  let cursor = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));

  const sprints = sprintsBuckets.map((bucket, index) => {
    const start = index === 0 ? cursor : cursor;
    const end = addDays(start, durationDays - 1);
    cursor = addDays(end, 1);

    return {
      sprint_number: index + 1,
      capacity: sprintCapacity,
      allocated_sp: bucket.sp,
      remaining_sp: sprintCapacity - bucket.sp,
      start_date: toISODate(start),
      end_date: toISODate(end),
      sprintDatesDisplay: `${formatShort(start)} - ${formatShort(end)}`,
      tasks: bucket.tasks.map((t) => ({ ...t, sprint: index + 1 })),
    };
  });

  const totalSp = tasks.reduce((sum, t) => sum + t.story_points, 0);
  const warnings = [];
  if (totalSp > SPRINT_OVERFLOW_MULTIPLE * sprintCapacity) {
    warnings.push({
      type: 'sprint_overflow',
      severity: 'advisory',
      message: `This feature requires ${sprints.length} sprints at your current capacity. Consider splitting the feature or increasing sprint capacity.`,
    });
  }

  return { sprint_count: sprints.length, sprints, warnings };
}
