import { gemini, handle } from "@/lib/gemini";
export const maxDuration = 60;
export const POST = (req: Request) => handle(req, async ({ message, history = [], context }) => {
  if (typeof message !== "string" || !message.trim()) throw new Error("Порожнє повідомлення");
  const past = history.slice(-12);
  while (past[0]?.role === "model") past.shift();
  const contents = [...past, { role: "user", text: message }].map((m: any) => ({ role: m.role, parts: [{ text: String(m.text) }] }));
  const system = `Ти персональний коуч, нутриціолог, стиліст і фінансовий наставник. Відповідай українською, коротко й конкретно, без Markdown-таблиць. Спирайся на дані користувача; якщо даних бракує, скажи про це. Не радь екстремальних дієт; при болю чи тривожних симптомах радь лікаря. У фінансах давай освітні пояснення, а не гарантії дохідності. Дані: ${JSON.stringify(context)}`;
  return { reply: await gemini(system, contents) };
});
