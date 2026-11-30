import { useState } from 'react';
import { ArrowRight, Menu, X } from 'lucide-react';
import Brand from './Brand';
import { Button } from './ui';

const LINKS = [
  { href: '#servicios', label: 'Servicios' },
  { href: '#como-funciona', label: 'Cómo funciona' },
  { href: '#testimonios', label: 'Testimonios' },
  { href: '#contacto', label: 'Contacto' },
];

export default function SiteHeader({ onOpenPortal }) {
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);

  return (
    <header className="sticky top-0 z-[100] border-b border-line/80 bg-white/85 backdrop-blur-xl">
      <div className="container-page flex h-[4.5rem] items-center justify-between gap-6">
        <Brand interactive={false} />

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Navegación principal">
          {LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-lg px-3 py-2 text-sm font-medium text-ink-soft transition duration-200 hover:bg-brand-50 hover:text-brand-800"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <Button variant="secondary" onClick={() => onOpenPortal('citas')}>
            Portal clínico
          </Button>
          <Button onClick={() => onOpenPortal('citas')}>
            Agendar consulta
            <ArrowRight className="size-4" aria-hidden="true" />
          </Button>
        </div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="grid size-10 place-items-center rounded-card border border-line text-ink transition hover:bg-brand-50 lg:hidden"
          aria-expanded={open}
          aria-controls="menu-movil"
          aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {open ? (
        <div id="menu-movil" className="border-t border-line bg-white lg:hidden">
          <nav className="container-page flex flex-col gap-1 py-4" aria-label="Navegación móvil">
            {LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={close}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-ink-soft transition hover:bg-brand-50 hover:text-brand-800"
              >
                {link.label}
              </a>
            ))}
            <div className="mt-3 grid gap-2">
              <Button
                variant="secondary"
                onClick={() => {
                  close();
                  onOpenPortal('citas');
                }}
              >
                Portal clínico
              </Button>
              <Button
                onClick={() => {
                  close();
                  onOpenPortal('citas');
                }}
              >
                Agendar consulta
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
