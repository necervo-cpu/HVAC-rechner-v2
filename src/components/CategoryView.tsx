import { getCategory, getVisibleModules, type CategoryId, type ModuleId } from '../modules/registry';
import { useBetaUnlock } from '../hooks/useBetaUnlock';
import { ModuleList } from './ModuleList';

interface CategoryViewProps {
  categoryId: CategoryId;
  onOpenModule: (id: ModuleId) => void;
}

export function CategoryView({ categoryId, onOpenModule }: CategoryViewProps) {
  const cat = getCategory(categoryId);
  const betaUnlocked = useBetaUnlock();
  const modules = getVisibleModules(betaUnlocked).filter((m) => m.category === categoryId);

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <span
          className="material-symbols-rounded text-[28px]"
          style={{ color: cat.color.varName }}
          aria-hidden="true"
        >
          {cat.icon}
        </span>
        <div className="flex items-center gap-2.5">
          <h1 className="text-[28px] leading-tight font-bold tracking-tight text-[var(--text-primary)]">
            {cat.label}
          </h1>
          {cat.badge && (
            <span className="status-pill inline-flex items-center rounded-full border border-[var(--system-orange-border)] bg-[var(--system-orange-tint)] px-2.5 py-0.5 text-[12px] font-semibold text-[var(--system-orange)]">
              {cat.badge}
            </span>
          )}
        </div>
      </div>

      <ModuleList modules={modules} onOpen={onOpenModule} />
    </div>
  );
}
