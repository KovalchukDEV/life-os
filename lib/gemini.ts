import { NextResponse } from "next/server";
type Msg = { role: "user" | "model"; parts: { text: string }[] };

export async function gemini(system: string, contents: Msg[], json = false): Promise<string> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY не налаштований на сервері");
  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents, generationConfig: json ? { responseMimeType: "application/json" } : {} }),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(`Gemini: ${j.error?.message ?? r.status}`);
  const text = j.candidates?.[0]?.content?.parts?.map((p: { text?: string; thought?: boolean }) => (p.thought ? "" : p.text ?? "")).join("");
  if (!text) throw new Error("Gemini повернув порожню відповідь");
  return text;
}
export const ask = (text: string): Msg[] => [{ role: "user", parts: [{ text }] }];

export async function handle(req: Request, fn: (body: any) => Promise<unknown>) {
  const code = process.env.APP_CODE;
  if (code && decodeURIComponent(req.headers.get("x-app-code") ?? "") !== code)
    return NextResponse.json({ error: "Невірний код доступу (вкладка «Ментор»)" }, { status: 401 });
  try { return NextResponse.json(await fn(await req.json())); }
  catch (e) { return NextResponse.json({ error: e instanceof Error ? e.message : "Невідома помилка" }, { status: 500 }); }
}
