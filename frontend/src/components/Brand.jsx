import { HeartPulse } from 'lucide-react';

export default function Brand({
  tone = 'dark',
  compact = false,
  interactive = true,
  onHome,
  className = '',
}) {
  const light = tone === 'light';
  const Element = interactive ? 'a' : 'div';

  return (
    <Element
      {...(interactive
        ? {
            href: '#inicio',
            onClick: (event) => {
              if (!onHome) return;
              event.preventDefault();
              onHome();
            },
            'aria-label': 'HealthSync, ir al inicio',
          }
        : {})}
      className={`${interactive ? 'group' : ''} inline-flex items-center gap-2.5 ${className}`}
    >
      <span
        className={`grid size-10 place-items-center rounded-[14px] ${
          interactive ? 'transition duration-200 ease-soft group-hover:-translate-y-0.5' : ''
        } ${
          light
            ? 'bg-white/10 text-white ring-1 ring-white/20'
            : 'bg-brand-700 text-white shadow-card'
        }`}
      >
        <HeartPulse className="size-5" strokeWidth={2.2} aria-hidden="true" />
      </span>
      <span className="leading-tight">
        <span
          className={`block text-[1.05rem] font-bold tracking-tight ${
            light ? 'text-white' : 'text-ink'
          }`}
        >
          HealthSync
        </span>
        {compact ? null : (
          <span
            className={`block text-[0.6rem] font-medium uppercase tracking-[0.18em] ${
              light ? 'text-brand-100/80' : 'text-muted'
            }`}
          >
            Red integrada de salud
          </span>
        )}
      </span>
    </Element>
  );
}
