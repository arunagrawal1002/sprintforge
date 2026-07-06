// Shared card primitives — no business logic. Tokens: DESIGN.md §10.
export function Card({ className = '', children, ...props }) {
  return (
    <div
      className={`bg-sf-surface border border-bd rounded-lg shadow-sm ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

// "How it works" step card — ghost-coloured step number is structural
// (signals ordered process), not decorative. DESIGN.md §10, §14.
export function StepCard({ number, title, description }) {
  return (
    <div className="bg-sf-surface border border-bd rounded-xl p-6 shadow-sm">
      <div className="font-display font-extrabold text-[34px] text-bd leading-none">
        {number}
      </div>
      <h3 className="font-display font-bold text-base mt-3">{title}</h3>
      <p className="font-body text-xs text-tx-secondary mt-2">{description}</p>
    </div>
  );
}
