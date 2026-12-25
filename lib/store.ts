"use client";
import { useCallback, useEffect, useState } from "react";

export type Meal = { id: string; date: string; name: string; calories: number; protein: number; carbs: number; fat: number };
export type Tx = { id: string; date: string; type: "income" | "expense"; category: string; amount: number; note: string };
export type Exercise = { sets: string; reps: string; done: boolean };
export type Review = { date: string; wins: string[]; weakPoints: string[]; nextWeekPlan: string[] };
export type Data = {
  weights: Record<string, number>; meals: Meal[]; workouts: Record<string, Record<string, Exercise>>;
  habits: Record<string, string[]>; bed: string; tx: Tx[]; lesson: number; learned: number[];
  wardrobe: string[]; reviews: Review[]; chat: { role: "user" | "model"; text: string }[]; code: string;
};
const empty: Data = { weights: {}, meals: [], workouts: {}, habits: {}, bed: "23:00", tx: [], lesson: 0, learned: [], wardrobe: [], reviews: [], chat: [], code: "" };

// Для Firestore достатньо замінити цей адаптер
const storage = {
  async load(): Promise<Data> {
    try { return { ...empty, ...JSON.parse(localStorage.getItem("life-os") || "{}") }; } catch { return empty; }
  },
  async save(d: Data) { try { localStorage.setItem("life-os", JSON.stringify(d)); } catch {} },
};
export type Props = { d: Data; set: (fn: (draft: Data) => void) => void };
export function useStore() {
  const [data, setData] = useState<Data | null>(null);
  useEffect(() => { storage.load().then(setData); }, []);
  useEffect(() => { if (data) storage.save(data); }, [data]);
  const set = useCallback<Props["set"]>((fn) => setData((old) => { const next = structuredClone(old!); fn(next); return next; }), []);
  return { data, set };
}
export const day = (ago = 0) => { const d = new Date(); d.setDate(d.getDate() - ago); return d.toLocaleDateString("sv-SE"); };
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2);
export const HABITS = ["Встав без snooze", "Склянка води", "10 хв розминки", "8000+ кроків"];
export const GOALS = { calories: 2050, protein: 160, carbs: 190, fat: 65 };
export const sum = <T,>(a: T[], f: (x: T) => number) => a.reduce((s, x) => s + f(x), 0);

export function context(d: Data) {
  const meals = d.meals.filter((m) => m.date === day());
  const month = d.tx.filter((t) => t.date.startsWith(day().slice(0, 7)));
  return {
    profile: { heightCm: 180, startKg: 95, goalKg: 80, goals: GOALS, wakeGoal: "06:00" },
    today: day(), weights: Object.entries(d.weights).sort().slice(-7),
    eatenToday: Object.fromEntries((["calories", "protein", "carbs", "fat"] as const).map((k) => [k, sum(meals, (m) => m[k])])),
    meals: meals.map((m) => m.name), workouts: Object.entries(d.workouts).sort().slice(-5),
    habitsToday: d.habits[day()] ?? [], plannedBedtime: d.bed,
    monthIncome: sum(month.filter((t) => t.type === "income"), (t) => t.amount),
    monthExpenses: month.filter((t) => t.type === "expense").map((t) => ({ category: t.category, amount: t.amount })),
    wardrobeBought: d.wardrobe,
  };
}
export function weekStats(d: Data) {
  const days = Array.from({ length: 7 }, (_, i) => day(6 - i));
  const w = days.filter((x) => d.weights[x]).map((x) => d.weights[x]);
  const meals = d.meals.filter((m) => days.includes(m.date));
  const logged = new Set(meals.map((m) => m.date)).size || 1;
  const tx = d.tx.filter((t) => days.includes(t.date));
  return {
    period: [days[0], days[6]], avgWeight: w.length ? sum(w, (x) => x) / w.length : null, weightChange: w.length > 1 ? w[w.length - 1] - w[0] : null,
    daysWithFoodLogged: new Set(meals.map((m) => m.date)).size,
    avgCalories: Math.round(sum(meals, (m) => m.calories) / logged), avgProtein: Math.round(sum(meals, (m) => m.protein) / logged),
    workoutDays: days.filter((x) => Object.values(d.workouts[x] ?? {}).some((e) => e.done)).length,
    habits: HABITS.map((h) => ({ habit: h, days: days.filter((x) => d.habits[x]?.includes(h)).length })),
    income: sum(tx.filter((t) => t.type === "income"), (t) => t.amount), expenses: sum(tx.filter((t) => t.type === "expense"), (t) => t.amount),
  };
}
export async function ai<T>(path: string, body: unknown, code: string): Promise<T> {
  const r = await fetch(`/api/ai/${path}`, { method: "POST", headers: { "Content-Type": "application/json", "x-app-code": encodeURIComponent(code) }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || `Помилка сервера (${r.status})`);
  return j as T;
}
