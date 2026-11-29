export interface ModuleHeaderProps {
  icon: string;
  /** CSS-Variable der Kategorie-Farbe, z. B. `var(--cat-elektro)` */
  color: string;
  title: string;
  subtitle: string;
}

export function ModuleHeader({ icon, color, title, subtitle }: ModuleHeaderProps) {
  return (
    <div>
      <div className="flex items-start gap-2.5">
        <span
          className="material-symbols-rounded shrink-0 text-[28px] mt-0.5"
          style={{ color }}
          aria-hidden="true"
        >
          {icon}
        </span>
        <h1 className="text-[var(--text-h1)] leading-snug font-semibold tracking-tight text-[var(--text-primary)]">
          {title}
        </h1>
      </div>
      <p className="mt-1 text-[14px] text-[var(--text-secondary)]">{subtitle}</p>
    </div>
  );
}
