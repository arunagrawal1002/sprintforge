// Won't Have stories — MoSCoW model only. Titles + rationale, no
// sub-tasks. PROJECT.md §5.
export function NotInScope({ stories }) {
  if (!stories || stories.length === 0) return null;

  return (
    <div className="mt-4">
      <h2 className="font-display font-bold text-base mb-2">Not in scope</h2>
      <div className="flex flex-col gap-2">
        {stories.map((story) => (
          <div key={story.id} className="bg-sf-bg border border-bd rounded-md px-3 py-2">
            <p className="font-body text-xs text-tx-secondary">{story.title}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
