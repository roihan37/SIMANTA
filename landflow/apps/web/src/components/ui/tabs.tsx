import React from "react";
import * as Tabs from "@radix-ui/react-tabs";
export function PeriodTabs({ mode, onChange }: { mode: string; onChange: (value: string) => void }) {
  return (
    <Tabs.Root value={mode} onValueChange={onChange}>
      <Tabs.List
        aria-label="Periode"
        className="flex rounded-lg bg-slate-100 p-1"
      >
        {Object.entries({
          day: "Harian",
          month: "Bulanan",
          year: "Tahunan",
        }).map(([key, label]) => (
          <Tabs.Trigger
            key={key}
            value={key}
            className="rounded-md px-3 py-1.5 font-medium text-slate-500 transition data-[state=active]:bg-white data-[state=active]:text-slate-950 data-[state=active]:shadow-sm"
          >
            {label}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
    </Tabs.Root>
  );
}
