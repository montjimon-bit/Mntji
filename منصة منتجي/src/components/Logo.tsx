export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <img src="/logo.svg" alt="" width={34} height={34} className={`size-[34px] ${light ? 'rounded-full bg-paper p-0.5' : ''}`} />
      <span className={`font-display text-2xl leading-none ${light ? 'text-paper' : 'text-petrol'}`}>منتجي</span>
    </span>
  );
}
