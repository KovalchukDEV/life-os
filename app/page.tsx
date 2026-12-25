"use client";
import { useState } from "react";
import { Dumbbell, Moon, Wallet, Sparkles } from "lucide-react";
import { useStore } from "@/lib/store";
import Body from "@/components/Body";
import Routine from "@/components/Routine";
import Finance from "@/components/Finance";
import Mentor from "@/components/Mentor";

const tabs = [["Тіло", Dumbbell, Body], ["Режим", Moon, Routine], ["Фінанси", Wallet, Finance], ["Ментор", Sparkles, Mentor]] as const;
export default function Page() {
  const { data, set } = useStore();
  const [tab, setTab] = useState(0);
  if (!data) return null;
  return (
    <>
      <main className="mx-auto max-w-md space-y-3 px-4 pb-28 pt-[calc(env(safe-area-inset-top)+16px)]">
        <h1 className="text-3xl font-black">{tabs[tab][0]}</h1>
        {/* усі вкладки змонтовані, щоб таймер і чат не скидалися */}
        {tabs.map(([name, , View], i) => <div key={name} hidden={i !== tab} className="space-y-3"><View d={data} set={set} /></div>)}
      </main>
      <nav className="fixed inset-x-0 bottom-0 grid grid-cols-4 border-t border-line bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        {tabs.map(([name, Icon], i) => (
          <button key={name} onClick={() => setTab(i)} className={`flex flex-col items-center gap-1 py-2 text-[11px] ${i === tab ? "text-olive" : "text-zinc-500"}`}>
            <Icon size={22} />{name}
          </button>
        ))}
      </nav>
    </>
  );
}
