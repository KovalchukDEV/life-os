"use client";
import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Bar, Card } from "./ui";
import { day, Props, sum, Tx, uid } from "@/lib/store";

const CATS = ["Репетиторство", "Школа", "Їжа", "Транспорт", "Одяг", "Інвестиції", "Інше"];
const LESSONS = [
  ["Правило 50/30/20", "50% доходу на потреби, 30% на бажання, 20% на заощадження й борги. Це орієнтир, пропорції підлаштуй під себе."],
  ["Спершу заплати собі", "Відкладай фіксований відсоток у день отримання доходу, а не те, що залишиться."],
  ["Складний відсоток", "Дохід починає приносити дохід. За умовних 10% річних 10 000 грн за 10 років стають близько 25 900 грн, без урахування податків та інфляції."],
  ["Фінансова подушка", "3–6 місяців витрат у доступному місці. Спочатку подушка, потім ризикові інвестиції."],
  ["ОВДП", "Облігації внутрішньої державної позики: ти позичаєш державі під відомий дохід. Перед купівлею перевір строк, комісії та ризики."],
  ["Диверсифікація", "Не тримай усе в одному активі, валюті чи установі."],
  ["ETF на S&P 500", "Фонд, що повторює індекс 500 великих компаній США. Ціна може сильно падати; перевір, який брокер і які правила доступні тобі."],
  ["Податки ФОП", "Веди облік доходів і відкладай на податки з кожного надходження. Ставки та ліміти змінюються, звіряй їх на сайті ДПС."],
  ["Імпульсивні покупки", "Правило 24 годин: додай річ у список і повернися завтра."],
  ["Інфляція", "Гроші без доходу втрачають купівельну спроможність. Порівнюй дохідність з інфляцією."],
];
export default function Finance({ d, set }: Props) {
  const [f, setF] = useState({ type: "expense" as Tx["type"], category: "Їжа", amount: "", note: "" });
  const month = d.tx.filter((t) => t.date.startsWith(day().slice(0, 7)));
  const inc = sum(month.filter((t) => t.type === "income"), (t) => t.amount), exp = sum(month.filter((t) => t.type === "expense"), (t) => t.amount);
  const fmt = (n: number) => n.toLocaleString("uk-UA") + " грн";
  const [title, body] = LESSONS[d.lesson % 10];
  return (<>
    <Card title="Баланс за місяць">
      <p className="text-3xl font-black">{fmt(inc - exp)}</p>
      <p className="text-sm text-zinc-400">Дохід {fmt(inc)}, витрати {fmt(exp)}, заощаджено {inc ? Math.round(((inc - exp) / inc) * 100) : 0}%</p>
    </Card>
    <Card title="Нова операція">
      <div className="grid grid-cols-2 gap-2">
        <select className="inp" value={f.type} onChange={(e) => setF({ ...f, type: e.target.value as Tx["type"] })}><option value="expense">Витрата</option><option value="income">Дохід</option></select>
        <select className="inp" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>{CATS.map((c) => <option key={c}>{c}</option>)}</select>
      </div>
      <input className="inp" inputMode="decimal" placeholder="Сума, грн" value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value })} />
      <input className="inp" placeholder="Коментар" value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} />
      <button className="btn w-full" onClick={() => { const amount = Number(f.amount.replace(",", ".")); if (!(amount > 0)) return; set((s) => { s.tx.push({ ...f, amount, id: uid(), date: day() }); }); setF({ ...f, amount: "", note: "" }); }}>Додати</button>
      {[...month].reverse().map((t) => <div key={t.id} className="flex justify-between gap-2 border-t border-line pt-2 text-sm">
        <span>{t.category} <span className="text-zinc-500">{t.note}</span></span>
        <span className="flex shrink-0 gap-2">{t.type === "income" ? "+" : "−"}{fmt(t.amount)}<button aria-label="Видалити" onClick={() => set((s) => { s.tx = s.tx.filter((x) => x.id !== t.id); })}><Trash2 size={16} /></button></span></div>)}
    </Card>
    <Card title={`Урок дня: ${title}`}>
      <p className="text-zinc-300">{body}</p>
      <Bar label="Вивчено" value={d.learned.length} max={10} />
      <div className="flex gap-2"><button className="btn" disabled={d.learned.includes(d.lesson % 10)} onClick={() => set((s) => { s.learned.push(s.lesson % 10); })}>Вивчено</button>
        <button className="alt" onClick={() => set((s) => { s.lesson = (s.lesson + 1) % 10; })}>Наступний урок</button></div>
    </Card>
  </>);
}
