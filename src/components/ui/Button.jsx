// Shared button primitives. No business logic — variants only.
// Tokens: DESIGN.md §8.
export function Button({ variant = 'primary', className = '', children, ...props }) {
  const base = 'font-body text-[13px] font-semibold rounded-md cursor-pointer transition-colors duration-150 tracking-[-0.01em]';

  const variants = {
    primary: 'bg-tx-primary text-white px-[30px] py-[13px] border-none hover:bg-black',
    ghost: 'bg-transparent border-none text-tx-secondary px-[10px] py-[6px] font-normal hover:text-tx-primary',
    action: 'bg-sf-raised border border-bd text-tx-secondary text-xs font-medium px-3 py-1.5 rounded-sm hover:border-bd-strong',
  };

  return (
    <button className={`${base} ${variants[variant] || variants.primary} ${className}`} {...props}>
      {children}
    </button>
  );
}

// Model selector toggle — active/inactive states per DESIGN.md §8.
export function ModelToggle({ active, className = '', children, ...props }) {
  const activeClasses = 'bg-tx-primary text-white border-[1.5px] border-tx-primary font-semibold';
  const inactiveClasses = 'bg-sf-surface text-tx-secondary border-[1.5px] border-bd';

  return (
    <button
      className={`font-body text-[13px] rounded-md px-4 py-2 cursor-pointer transition-colors duration-150 ${active ? activeClasses : inactiveClasses} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
