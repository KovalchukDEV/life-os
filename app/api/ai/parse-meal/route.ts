import { ask, gemini, handle } from "@/lib/gemini";
export const maxDuration = 60;
export const POST = (req: Request) => handle(req, async ({ text }) => {
  if (typeof text !== "string" || !text.trim()) throw new Error("Напиши, що ти з'їв");
  const m = JSON.parse(await gemini('Оціни сумарні КБЖВ страв. Крупи без уточнення вважай готовими. Поверни лише JSON {"name":string,"calories":number,"protein":number,"carbs":number,"fat":number}, name українською. Якщо це не їжа, name має бути порожнім.', ask(text), true));
  const n = (v: unknown) => Math.max(0, Math.round(Number(v) || 0));
  if (!m.name) throw new Error("Не вдалося розпізнати їжу");
  return { name: String(m.name), calories: n(m.calories), protein: n(m.protein), carbs: n(m.carbs), fat: n(m.fat) };
});
