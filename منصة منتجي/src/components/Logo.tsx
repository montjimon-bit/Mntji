export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <img src="/logo.svg" alt="" width={30} height={30} className={`size-[30px] ${light ? 'rounded-full bg-paper p-0.5' : ''}`} />
      <span className={`font-display text-[1.6rem] font-extrabold leading-none tracking-tight ${light ? 'text-paper' : 'text-ink'}`}>منتجي</span>
    </span>
  );
}
