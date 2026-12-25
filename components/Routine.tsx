"use client";
import { Card, Check, toggled } from "./ui";
import { day, HABITS, Props } from "@/lib/store";
export default function Routine({ d, set }: Props) {
  const [h, m] = d.bed.split(":").map(Number);
  const at = (cycles: number) => { const t = (h * 60 + m + 15 + cycles * 90) % 1440; return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`; };
  const done = d.habits[day()] ?? [];
  return (<>
    <Card title="Цикли сну">
      <p className="text-sm text-zinc-400">Для підйому о 6:00 лягай о 22:15 (5 циклів). Зсувай відбій на 15 хв кожні кілька днів.</p>
      <div className="flex gap-2"><input type="time" className="inp" value={d.bed} onChange={(e) => e.target.value && set((s) => { s.bed = e.target.value; })} />
        <button className="btn shrink-0" onClick={() => set((s) => { s.bed = new Date().toTimeString().slice(0, 5); })}>Лягаю зараз</button></div>
      <div className="grid grid-cols-2 gap-2">{[5, 4].map((c) => <div key={c} className="rounded-lg border border-line p-3"><p className="text-3xl font-black text-olive">{at(c)}</p><p className="text-sm text-zinc-400">{c} циклів, {c * 1.5} год</p></div>)}</div>
      <p className="text-xs text-zinc-500">Цикл 90 хв — орієнтир. Дорослим зазвичай потрібно щонайменше 7 годин сну.</p>
    </Card>
    <Card title={`Ранок: ${done.length} з ${HABITS.length}`}>
      {HABITS.map((x) => <Check key={x} label={x} on={done.includes(x)} toggle={() => set((s) => { s.habits[day()] = toggled(s.habits[day()] ?? [], x); })} />)}
    </Card>
  </>);
}
