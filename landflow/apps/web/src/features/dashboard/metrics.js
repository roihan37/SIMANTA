import { statuses } from "../../../../../packages/contracts/index.js";
export function metrics(rows, start, end, mode) {
  const slices = [];
  for (let d = new Date(start); d < new Date(end);) {
    if (mode === "day") {
      for (let i = 0; i < 24; i++)
        slices.push(start + " " + String(i).padStart(2, "0"));
      break;
    }
    slices.push(d.toISOString().slice(0, mode === "year" ? 7 : 10));
    if (mode === "year") d.setUTCMonth(d.getUTCMonth() + 1);
    else d.setUTCDate(d.getUTCDate() + 1);
  }
  const groups = { "Total bidang": rows };
  for (const s of statuses) groups[s] = rows.filter((r) => r.status === s);
  groups["Masuk periode ini"] = rows.filter(
    (r) => r.entered >= start && r.entered < end,
  );
  groups["Selesai periode ini"] = rows.filter(
    (r) => r.done >= start && r.done < end,
  );
  groups["Lewat tenggat"] = rows.filter((r) => r.overdue);
  const series = slices.map((key) => ({
    key,
    incoming: rows.filter((r) => r.entered.startsWith(key)),
    done: rows.filter((r) => r.done?.startsWith(key)),
  }));
  return { groups, series };
}
