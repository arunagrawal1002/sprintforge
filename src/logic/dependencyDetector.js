// Dependency Detector — second component in the logic layer. Rule-based,
// deterministic (no AI). Full spec: docs/SKILL_dependency.md.
//
// Operates on the flat, epic-wide sub-task list so a DB task in Story 1
// can correctly gate an API task in Story 2. Rule 4 (infrastructure /
// environment setup -> all other tasks) has no matching task `type` in
// Call 2's schema (UI/API/DB/Auth/Integration only) and is intentionally
// not implemented — there is nothing for it to match against.
import { DEPENDENCY_KEYWORDS } from './constants';

function pickPrerequisite(candidates, task) {
  if (candidates.length === 0) return null;
  const sameStory = candidates.find((c) => c.storyId === task.storyId && c.id !== task.id);
  if (sameStory) return sameStory;
  return candidates.find((c) => c.id !== task.id) || null;
}

// tasks: [{ id, title, type, storyId, story_points, ... }]
export function detectDependencies(tasks) {
  const byType = {
    DB: tasks.filter((t) => t.type === 'DB'),
    API: tasks.filter((t) => t.type === 'API'),
    Auth: tasks.filter((t) => t.type === 'Auth'),
    Integration: tasks.filter((t) => t.type === 'Integration'),
  };

  const withDeps = tasks.map((task) => {
    const lowerTitle = task.title.toLowerCase();
    let dependsOn = null;

    // Rule 1: DB (schema/migration) -> API touching that schema.
    if (task.type === 'API') {
      const prereq = pickPrerequisite(byType.DB, task);
      if (prereq) dependsOn = prereq.id;
    }
    // Rule 2: Auth config -> OAuth/SSO callbacks, protected routes.
    if (!dependsOn && DEPENDENCY_KEYWORDS.authConsumer.some((kw) => lowerTitle.includes(kw))) {
      const prereq = pickPrerequisite(byType.Auth, task);
      if (prereq) dependsOn = prereq.id;
    }
    // Rule 3: API endpoint -> UI component consuming it.
    if (!dependsOn && task.type === 'UI') {
      const prereq = pickPrerequisite(byType.API, task);
      if (prereq) dependsOn = prereq.id;
    }
    // Rule 5: Integration (third-party connection) -> any task consuming it.
    if (!dependsOn && DEPENDENCY_KEYWORDS.integrationConsumer.some((kw) => lowerTitle.includes(kw))) {
      const prereq = pickPrerequisite(byType.Integration, task);
      if (prereq) dependsOn = prereq.id;
    }

    return { ...task, depends_on: dependsOn };
  });

  // Circular dependency handling. With one dependency slot per task, a
  // cycle can only be a direct 2-cycle (A -> B -> A). Break it by keeping
  // the higher-SP task as the prerequisite. docs/SKILL_dependency.md.
  const dependsOnMap = new Map(withDeps.map((t) => [t.id, t.depends_on]));
  const spById = new Map(withDeps.map((t) => [t.id, t.story_points]));
  const noteById = new Map();

  for (const t of withDeps) {
    const dep = dependsOnMap.get(t.id);
    if (!dep || noteById.has(t.id)) continue;
    if (dependsOnMap.get(dep) === t.id) {
      if ((spById.get(t.id) || 0) >= (spById.get(dep) || 0)) {
        dependsOnMap.set(dep, null);
      } else {
        dependsOnMap.set(t.id, null);
      }
      noteById.set(t.id, 'cycle resolved');
      noteById.set(dep, 'cycle resolved');
    }
  }

  const resolved = withDeps.map((t) => ({
    ...t,
    depends_on: dependsOnMap.get(t.id) ?? null,
    ...(noteById.has(t.id) ? { dependency_note: noteById.get(t.id) } : {}),
  }));

  // Topological order — prerequisites before dependents. `order` drives
  // Sprint Allocator sequencing.
  const ordered = [];
  const remaining = new Map(resolved.map((t) => [t.id, t]));
  while (remaining.size > 0) {
    const next = [...remaining.values()].find((t) => t.depends_on == null || !remaining.has(t.depends_on));
    const chosen = next || [...remaining.values()][0]; // guard against any unforeseen cycle
    ordered.push(chosen);
    remaining.delete(chosen.id);
  }

  return ordered.map((t, i) => ({ ...t, order: i + 1 }));
}
