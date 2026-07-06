// Priority/task-type/category/MoSCoW badges. DESIGN.md §6-7.
// Priority is expressed through visual weight, never colour:
// P1 inverted (max contrast), P2 outlined, P3 recessed.
const PRIORITY_STYLES = {
  P1: 'bg-tx-primary text-white',
  P2: 'bg-sf-surface text-tx-primary border-[1.5px] border-tx-primary',
  P3: 'bg-sf-raised text-tx-secondary',
};

export function PriorityBadge({ priority }) {
  if (!priority) return null;
  return (
    <span
      className={`font-mono text-[10px] font-medium tracking-[0.04em] px-2 py-0.5 rounded-sm ${PRIORITY_STYLES[priority] || PRIORITY_STYLES.P3}`}
    >
      {priority}
    </span>
  );
}

// Generic tag — task type, category, model name. DESIGN.md §7.
export function Tag({ children }) {
  return (
    <span className="font-mono text-[10px] font-medium tracking-[0.04em] px-2 py-0.5 rounded-sm bg-sf-raised text-tx-secondary border border-bd">
      {children}
    </span>
  );
}

// MoSCoW classification badge — only rendered when priority_model is MoSCoW.
export function MoscowBadge({ classification }) {
  if (!classification || classification === 'null') return null;
  return (
    <span className="font-mono text-[10px] font-medium tracking-[0.04em] px-2 py-0.5 rounded-sm bg-sf-surface text-tx-primary border-[1.5px] border-bd-strong">
      {classification}
    </span>
  );
}
