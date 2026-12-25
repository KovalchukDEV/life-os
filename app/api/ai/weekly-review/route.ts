import { ask, gemini, handle } from "@/lib/gemini";
export const maxDuration = 60;
export const POST = (req: Request) => handle(req, async ({ stats, context }) => {
  const r = JSON.parse(await gemini('Ти чесний персональний коуч. Зроби розбір 7 днів українською лише за наданими даними; відсутні записи не вважай провалом, а вкажи, що даних мало. Поверни лише JSON {"wins":string[],"weakPoints":string[],"nextWeekPlan":string[]}, до 4 коротких пунктів у кожному.', ask(JSON.stringify({ stats, context })), true));
  const list = (v: unknown) => (Array.isArray(v) ? v.map(String) : []);
  return { wins: list(r.wins), weakPoints: list(r.weakPoints), nextWeekPlan: list(r.nextWeekPlan) };
});
