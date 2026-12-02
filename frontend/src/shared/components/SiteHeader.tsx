import { Icon } from './Icon'

export function SiteHeader() {
  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8">
        <a aria-label="Nube Market, inicio" className="flex items-center gap-3" href="#">
          <span className="grid size-10 place-items-center rounded-2xl bg-brand text-surface shadow-sm shadow-brand/20">
            <Icon className="size-5" name="bag" />
          </span>
          <span className="text-[19px] font-extrabold tracking-tight text-ink">
            nube<span className="text-brand">.</span>
          </span>
        </a>
        <div className="hidden items-center gap-2 rounded-full bg-brand-soft px-3 py-1.5 text-xs font-bold uppercase tracking-[0.12em] text-brand sm:flex">
          <Icon className="size-3.5" name="sparkle" />
          Un mundo por descubrir
        </div>
        <a
          className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm font-semibold text-ink transition hover:border-brand/30 hover:text-brand"
          href="#catalogo"
        >
          <Icon className="size-4" name="bag" />
          <span>Productos</span>
        </a>
      </div>
    </header>
  )
}
