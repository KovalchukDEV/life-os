"use client";
import { useState } from "react";
import { Card, Check, toggled } from "./ui";
import { ai, context, day, Props, Review, weekStats } from "@/lib/store";

const CLOTHES = ["Чорна шкірянка Cafe Racer", "Графітове хенлі", "Чорний гольф", "Темно-сіра джинсовка", "Прямі чорні джинси", "Черевики челсі", "Стрижка Short Textured Quiff"];
const PROMPTS = ["Склади меню на залишок калорій", "Дай пораду по турніках на сьогодні", "Поясни тему з фінансів простими словами"];
const BLOCKS = [["wins", "Що пішло круто"], ["weakPoints", "Слабка точка"], ["nextWeekPlan", "План на наступний тиждень"]] as const;
export default function Mentor({ d, set }: Props) {
  const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(""); const [err, setErr] = useState("");
  async function run(kind: string, job: () => Promise<void>) {
    setBusy(kind); setErr("");
    try { await job(); } catch (e) { setErr((e as Error).message); }
    setBusy("");
  }
  const review = () => run("review", async () => {
    const r = await ai<Omit<Review, "date">>("weekly-review", { stats: weekStats(d), context: context(d) }, d.code);
    set((s) => { s.reviews.unshift({ ...r, date: day() }); });
  });
  const send = (message: string) => run("chat", async () => {
    const { reply } = await ai<{ reply: string }>("chat", { message, history: d.chat, context: context(d) }, d.code);
    set((s) => { s.chat.push({ role: "user", text: message }, { role: "model", text: reply }); s.chat = s.chat.slice(-40); });
    setMsg("");
  });
  return (<>
    <Card title="ШІ-ментор">
      <div className="max-h-96 space-y-2 overflow-y-auto">
        {!d.chat.length && <p className="text-sm text-zinc-500">Запитай про їжу, тренування, стиль чи гроші.</p>}
        {d.chat.map((c, i) => <p key={i} className={`whitespace-pre-wrap rounded-lg p-3 text-sm ${c.role === "user" ? "ml-8 bg-line" : "mr-4 border border-line"}`}>{c.text}</p>)}
        {busy === "chat" && <p className="text-sm text-steel">Думаю…</p>}
      </div>
      <div className="flex flex-wrap gap-2">{PROMPTS.map((p) => <button key={p} className="alt" disabled={!!busy} onClick={() => send(p)}>{p}</button>)}</div>
      <div className="flex gap-2"><input className="inp" placeholder="Повідомлення" value={msg} onChange={(e) => setMsg(e.target.value)} onKeyDown={(e) => e.key === "Enter" && msg.trim() && !busy && send(msg)} />
        <button className="btn" disabled={!!busy || !msg.trim()} onClick={() => send(msg)}>Надіслати</button></div>
      {err && <p role="alert" className="text-sm text-red-400">{err}</p>}
    </Card>
    <Card title="Недільний розбір тижня">
      <button className="btn w-full" disabled={!!busy} onClick={review}>{busy === "review" ? "Аналізую…" : "Зробити підсумок тижня"}</button>
      {d.reviews.map((r, i) => <details key={i} open={i === 0} className="border-t border-line pt-2"><summary>{r.date}</summary>
        {BLOCKS.map(([k, t]) => <div key={k} className="mt-2"><h3 className="text-olive">{t}</h3><ul className="list-disc pl-5 text-sm">{r[k].map((x, j) => <li key={j}>{x}</li>)}</ul></div>)}</details>)}
    </Card>
    <Card title="Гардероб">{CLOTHES.map((c) => <Check key={c} label={c} on={d.wardrobe.includes(c)} toggle={() => set((s) => { s.wardrobe = toggled(s.wardrobe, c); })} />)}</Card>
    <Card title="Код доступу"><input type="password" className="inp" placeholder="APP_CODE із Vercel" value={d.code} onChange={(e) => set((s) => { s.code = e.target.value; })} /></Card>
  </>);
}
