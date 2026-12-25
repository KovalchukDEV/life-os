export const Card = ({ title, children }: { title: string; children: React.ReactNode }) => <section className="card"><h2 className="font-bold">{title}</h2>{children}</section>;
export const Bar = ({ value, max, label }: { value: number; max: number; label: string }) => (
  <div><div className="mb-1 flex justify-between text-sm text-zinc-400"><span>{label}</span><span>{Math.round(value)} / {max}</span></div>
    <div className="h-2 rounded bg-line"><div className={`h-2 rounded ${value > max ? "bg-amber-400" : "bg-olive"}`} style={{ width: `${Math.max(0, Math.min(100, (value / max) * 100))}%` }} /></div></div>
);
export const Check = ({ on, label, toggle }: { on: boolean; label: string; toggle: () => void }) => (
  <label className="flex items-center gap-3 py-1"><input type="checkbox" className="h-5 w-5 accent-[#4ADE80]" checked={on} onChange={toggle} /><span>{label}</span></label>
);
export const toggled = <T,>(a: T[], x: T) => (a.includes(x) ? a.filter((y) => y !== x) : [...a, x]);
