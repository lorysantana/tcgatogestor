import logo from '@/assets/tcgato-logo.png';
import { Avatar } from '@/components/ui/Avatar';
import { Icon } from '@/components/ui/Icon';
import { IconButton } from '@/components/ui/IconButton';
import { Pill } from '@/components/ui/Pill';
import { cn } from '@/lib/cn';
import { NAV_ITEMS, type AppSection } from './constants';

export type { AppSection };



export interface MobileBottomNavProps {
  active: AppSection;
  onNavigate: (section: AppSection) => void;
  className?: string;
}

/** Barra de navegação inferior do celular (84 px, 4 abas). */
export function MobileBottomNav({ active, onNavigate, className }: MobileBottomNavProps) {
  return (
    <nav
      aria-label="Navegação principal"
      className={cn('grid h-[84px] shrink-0 grid-cols-4 border-t border-solid border-line bg-white px-[8px] pt-[8px] pb-[20px]', className)}
    >
      {NAV_ITEMS.map((n) => {
        const on = n.key === active;
        return (
          <button
            key={n.key}
            type="button"
            aria-current={on ? 'page' : undefined}
            onClick={() => onNavigate(n.key)}
            // px 6 / py 1 = padding padrão do <button> no navegador, que o protótipo não sobrescreve
            className={cn('flex flex-col items-center gap-[2px] border-none bg-transparent px-[6px] py-[1px]', on ? 'text-pink-ink' : 'text-muted')}
          >
            <Icon
              name={n.icon}
              size={24}
              fill={on}
              className={cn('rounded-[12px] px-[16px] py-[2px]', on ? 'bg-pink-soft' : 'bg-transparent')}
            />
            <span className="text-[11px] font-extrabold">{n.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

export interface WebSidebarProps {
  active: AppSection;
  onNavigate: (section: AppSection) => void;
  /** Nome de quem está logado. */
  operator: string;
  onLogout: () => void;
  className?: string;
}

/** Menu lateral da versão web: logo, selo "Gestor", navegação e cartão de quem está logado. */
export function WebSidebar({ active, onNavigate, operator, onLogout, className }: WebSidebarProps) {
  return (
    <aside className={cn('flex flex-col gap-[28px] border-r border-solid border-line bg-white px-[16px] py-[24px]', className)}>
      <div className="flex flex-col items-start gap-[6px] px-[8px]">
        <img src={logo} alt="TCGato" className="block h-auto w-[150px]" />
        <Pill variant="brand-sm">Gestor</Pill>
      </div>
      <nav aria-label="Navegação principal" className="flex flex-col gap-[4px]">
        {NAV_ITEMS.map((n) => {
          const on = n.key === active;
          return (
            <button
              key={n.key}
              type="button"
              aria-current={on ? 'page' : undefined}
              onClick={() => onNavigate(n.key)}
              className={cn(
                'flex h-[46px] items-center gap-[12px] rounded-[14px] border-none px-[12px] text-left text-[15px] font-extrabold hover:bg-pink-wash',
                on ? 'bg-pink-soft text-pink-ink' : 'bg-transparent text-ink',
              )}
            >
              <Icon name={n.icon} size={22} fill={on} />
              {n.label}
            </button>
          );
        })}
      </nav>
      <div className="mt-auto flex items-center gap-[10px] rounded-[16px] bg-surface p-[12px]">
        <Avatar name={operator} size={38} />
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="text-[14px] font-extrabold">{operator}</span>
          <span className="text-[12px] text-muted">TCGato Store</span>
        </div>
        <IconButton icon="logout" label="Sair" title="Sair" variant="white" size={34} onClick={onLogout} />
      </div>
    </aside>
  );
}

export interface MobileTopBarProps {
  title: string;
  onBack: () => void;
  className?: string;
}

/** Topo das telas internas do celular: botão voltar e título. */
export function MobileTopBar({ title, onBack, className }: MobileTopBarProps) {
  return (
    <div className={cn('flex shrink-0 items-center gap-[12px] px-[16px] pt-[4px] pb-[8px]', className)}>
      <IconButton icon="arrow_back" label="Voltar" variant="outline" size={44} onClick={onBack} />
      <div className="flex-1 font-display text-[21px] font-semibold">{title}</div>
    </div>
  );
}
