// Markdown export — PROJECT.md §6. Chosen over PDF for LLM compatibility,
// Jira/Notion paste-ability, and universal readability.
// Fields not yet assigned by the logic layer (story points, sprint,
// depends_on, priority, sprint dates) render as "—" rather than being
// omitted, so the exported shape doesn't change once that stage lands.
export function epicToMarkdown({ epic, category, priorityModel }) {
  const lines = [];

  lines.push(`# Epic: ${epic.name}`);
  lines.push(
    `Priority: ${epic.priority ?? '—'} | Model: ${priorityModel} | Total: ${epic.totalStoryPoints ?? '—'} SP | Sprints: ${epic.sprintCount ?? '—'}`
  );
  lines.push('');
  lines.push(`**Category:** ${category}`);
  lines.push('');
  lines.push(`**Problem:** ${epic.prd.problem_statement}`);
  lines.push(`**Goal:** ${epic.prd.goal}`);
  lines.push(`**Success metric:** ${epic.prd.success_metric}`);
  lines.push('');
  lines.push('**In scope:**');
  epic.prd.in_scope.forEach((item) => lines.push(`- ${item}`));
  lines.push('');
  lines.push('**Out of scope:**');
  epic.prd.out_of_scope.forEach((item) => lines.push(`- ${item}`));
  lines.push('');

  epic.stories.forEach((story, i) => {
    if (story.moscow_classification === "Won't Have") return;

    lines.push(`## Story ${i + 1}: ${story.title}`);
    if (story.moscow_classification && story.moscow_classification !== 'null') {
      lines.push(`MoSCoW: ${story.moscow_classification} | SP: ${story.storyPoints ?? '—'} | Sprint: ${story.sprint ?? '—'}`);
    } else {
      lines.push(`SP: ${story.storyPoints ?? '—'} | Sprint: ${story.sprint ?? '—'}`);
    }
    lines.push('');
    lines.push('**Acceptance Criteria:**');
    story.acceptance_criteria.forEach((c) => lines.push(`- ${c}`));
    lines.push('');
    lines.push('### Sub-tasks');
    lines.push('| Task | Type | SP | Sprint | Depends On |');
    lines.push('|------|------|----|--------|------------|');
    story.subtasks.forEach((task) => {
      lines.push(
        `| ${task.title} | ${task.type} | ${task.storyPoints ?? '—'} | ${task.sprint ?? '—'} | ${task.dependsOn ?? '—'} |`
      );
    });
    lines.push('');
  });

  const wontHave = epic.stories.filter((s) => s.moscow_classification === "Won't Have");
  if (wontHave.length > 0) {
    lines.push('## Not in scope');
    wontHave.forEach((s) => lines.push(`- ${s.title}`));
  }

  return lines.join('\n');
}
