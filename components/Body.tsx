"use client";
import { useEffect, useRef, useState } from "react";
import { Trash2 } from "lucide-react";
import { Bar, Card, Check } from "./ui";
import { ai, day, GOALS, Meal, Props, sum, uid } from "@/lib/store";

const EX = ["Підтягування", "Віджимання на брусах", "Присідання", "Підйом ніг у висі"];
const F = [["calories", "Ккал"], ["protein", "Білок"], ["carbs", "Вуглеводи"], ["fat", "Жири"]] as const;
export default function Body({ d, set }: Props) {
  const [w, setW] = useState(""); const [text, setText] = useState(""); const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  const [man, setMan] = useState<Record<string, string>>({});
  const [end, setEnd] = useState(0); const [left, setLeft] = useState(0); const audio = useRef<AudioContext | null>(null);
  const weight = Object.entries(d.weights).sort().pop()?.[1] ?? 95;
  const meals = d.meals.filter((m) => m.date === day());
  const add = (m: Omit<Meal, "id" | "date">) => set((s) => { s.meals.push({ ...m, id: uid(), date: day() }); });

  useEffect(() => {
    if (!end) return;
    const t = setInterval(() => {
      const s = Math.ceil((end - Date.now()) / 1000);
      setLeft(Math.max(0, s));
      if (s > 0) return;
      setEnd(0); navigator.vibrate?.([300, 100, 300]);
      const a = audio.current; if (!a) return;
      [0, 0.3, 0.6].forEach((at) => { const o = a.createOscillator(); o.frequency.value = 880; o.connect(a.destination); o.start(a.currentTime + at); o.stop(a.currentTime + at + 0.2); });
    }, 250);
    return () => clearInterval(t);
  }, [end]);
  function timer(s: number) { audio.current ??= new AudioContext(); audio.current.resume(); setLeft(s); setEnd(Date.now() + s * 1000); }
  async function parse() {
    setBusy(true); setErr("");
    try { add(await ai<Omit<Meal, "id" | "date">>("parse-meal", { text }, d.code)); setText(""); }
    catch (e) { setErr((e as Error).message); }
    setBusy(false);
  }
  return (<>
    <Card title={`Вага ${weight} кг`}>
      <p className="text-sm text-zinc-400">Скинуто {(95 - weight).toFixed(1)} кг, залишилося {Math.max(0, weight - 80).toFixed(1)} кг</p>
      <Bar label="Прогрес, кг" value={+(95 - weight).toFixed(1)} max={15} />
      <div className="flex gap-2"><input className="inp" inputMode="decimal" placeholder="Вага сьогодні" value={w} onChange={(e) => setW(e.target.value)} />
        <button className="btn" onClick={() => { const n = Number(w.replace(",", ".")); if (n > 30 && n < 300) { set((s) => { s.weights[day()] = n; }); setW(""); } }}>Зберегти</button></div>
    </Card>
    <Card title="Харчування сьогодні">
      {F.map(([k, l]) => <Bar key={k} label={l} value={sum(meals, (m) => m[k])} max={GOALS[k]} />)}
      <textarea className="inp" rows={2} placeholder="200 г курки, 150 г гречки і 2 яйця" value={text} onChange={(e) => setText(e.target.value)} />
      <button className="btn w-full" disabled={busy || !text.trim()} onClick={parse}>{busy ? "Рахую…" : "Порахувати й додати"}</button>
      {err && <p role="alert" className="text-sm text-red-400">{err}</p>}
      <details><summary className="text-sm text-steel">Додати вручну</summary>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {[["name", "Назва"], ...F].map(([k, l]) => <input key={k} className="inp" placeholder={l} inputMode={k === "name" ? "text" : "decimal"} value={man[k] ?? ""} onChange={(e) => setMan({ ...man, [k]: e.target.value })} />)}
          <button className="alt" onClick={() => { if (!man.name) return; const n = (k: string) => Number(man[k]) || 0; add({ name: man.name, calories: n("calories"), protein: n("protein"), carbs: n("carbs"), fat: n("fat") }); setMan({}); }}>Додати</button>
        </div></details>
      {meals.map((m) => <div key={m.id} className="flex items-center justify-between gap-2 border-t border-line pt-2 text-sm">
        <span>{m.name}<br /><span className="text-zinc-500">{m.calories} ккал, Б {m.protein}, В {m.carbs}, Ж {m.fat}</span></span>
        <button aria-label="Видалити" onClick={() => set((s) => { s.meals = s.meals.filter((x) => x.id !== m.id); })}><Trash2 size={18} /></button></div>)}
    </Card>
    <Card title="Турніки">
      {EX.map((name) => {
        const x = d.workouts[day()]?.[name] ?? { sets: "", reps: "", done: false };
        const up = (p: Partial<typeof x>) => set((s) => { (s.workouts[day()] ??= {})[name] = { ...x, ...p }; });
        return <div key={name} className="border-t border-line pt-2"><Check on={x.done} label={name} toggle={() => up({ done: !x.done })} />
          <div className="flex gap-2"><input className="inp" inputMode="numeric" placeholder="Підходи" value={x.sets} onChange={(e) => up({ sets: e.target.value })} /><input className="inp" inputMode="numeric" placeholder="Повторення" value={x.reps} onChange={(e) => up({ reps: e.target.value })} /></div></div>;
      })}
      <p className="text-center text-4xl font-black tabular-nums">{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</p>
      <div className="grid grid-cols-4 gap-2">{[60, 90, 120].map((s) => <button key={s} className="alt" onClick={() => timer(s)}>{s} с</button>)}<button className="alt" onClick={() => { setEnd(0); setLeft(0); }}>Стоп</button></div>
    </Card>
  </>);
}
