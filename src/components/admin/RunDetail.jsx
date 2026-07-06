import { OutputPanel } from '../tool/OutputPanel';

const SEVERITY_LABEL = { critical: 'CRITICAL', advisory: 'ADVISORY' };

// Expanded run detail: clarification chat history, clarification
// conflicts (with resolution status), full Jira output (read-only,
// reusing OutputPanel), and recorded feedback. PROJECT.md §7.
export function RunDetail({ run }) {
  const outputData = {
    category: run.category,
    epic: {
      name: run.prd_output?.name,
      prd: {
        problem_statement: run.prd_output?.problem_statement,
        goal: run.prd_output?.goal,
        success_metric: run.prd_output?.success_metric,
        in_scope: run.prd_output?.in_scope || [],
        out_of_scope: run.prd_output?.out_of_scope || [],
      },
      stories: run.tasks_output || [],
      priority: run.priority,
      priorityModel: run.priority_model,
      priorityScore: run.priority_score,
      priorityReason: run.priority_reason,
      totalStoryPoints: run.total_story_points,
      sprintCount: run.sprint_count,
    },
    sprintWarnings: run.sprint_warnings || [],
  };

  const chat = run.clarification_chat || [];
  const conflicts = run.clarification_conflicts || [];

  return (
    <div className="bg-sf-bg border border-bd rounded-lg p-5 flex flex-col gap-6">
      {run.refreshed_from && (
        <p className="font-mono text-[10px] text-tx-tertiary">Refreshed from run {run.refreshed_from}</p>
      )}

      {chat.length > 0 && (
        <div>
          <h3 className="font-display font-bold text-sm mb-2">Clarification chat</h3>
          <div className="flex flex-col gap-1.5">
            {chat.map((turn, i) => (
              <div key={i} className="text-xs">
                <p className="font-body text-tx-secondary">Q: {turn.question?.question}</p>
                <p className="font-body text-tx-primary">A: {turn.answer}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {conflicts.length > 0 && (
        <div>
          <h3 className="font-display font-bold text-sm mb-2">Clarification conflicts</h3>
          <div className="flex flex-col gap-1.5">
            {conflicts.map((c, i) => (
              <div key={i} className="border border-bd rounded-md px-3 py-2 bg-sf-surface">
                <div className="flex items-center gap-2">
                  <span
                    className={`font-mono text-[10px] px-2 py-0.5 rounded-sm ${
                      c.severity === 'critical' ? 'bg-tx-primary text-white' : 'bg-sf-raised text-tx-secondary'
                    }`}
                  >
                    {SEVERITY_LABEL[c.severity] || c.severity}
                  </span>
                  <span className="font-mono text-[10px] text-tx-tertiary uppercase">{c.status}</span>
                </div>
                <p className="font-body text-xs text-tx-primary mt-1">{c.description}</p>
                <p className="font-body text-xs text-tx-secondary">{c.impact}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <h3 className="font-display font-bold text-sm mb-2">Full output</h3>
        <OutputPanel
          data={outputData}
          priorityModel={run.priority_model}
          sprintCapacity={run.sprint_capacity}
          feedback={run.feedback}
          readOnly
        />
      </div>
    </div>
  );
}
