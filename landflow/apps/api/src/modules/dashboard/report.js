import { period, statuses } from "../../../../../packages/contracts/index.js";
export async function report(db, mode, date) {
  const [start, end] = period(mode, date);
  const { rows } = await db.query(
    `
 WITH history AS (
 SELECT *, min(at_time) over(partition by parcel) created,
 min(at_time) filter(where stage='Selesai') over(partition by parcel) finished
 FROM work_event WHERE at_time < ($1::date::timestamp AT TIME ZONE 'Asia/Jakarta')
 )
 SELECT DISTINCT ON(parcel) parcel,hak,su,nib,kel,kec,kw,team,pic,stage,note,
 to_char(at_time at time zone 'Asia/Jakarta','YYYY-MM-DD HH24:MI') updated,
 to_char(created at time zone 'Asia/Jakarta','YYYY-MM-DD HH24:MI') entered,
 to_char(finished at time zone 'Asia/Jakarta','YYYY-MM-DD HH24:MI') done,
 coalesce(stage='Cari GS/SU' AND due < ($1::date::timestamp AT TIME ZONE 'Asia/Jakarta'),false) overdue
 FROM history ORDER BY parcel,at_time DESC`,
    [end],
  );
  for (const r of rows)
    r.status =
      statuses[
        { Inventarisasi: 0, "Cari GS/SU": 2, Selesai: 3, "Belum tuntas": 4 }[
          r.stage
        ] ?? 1
      ];
  return { start, end, rows };
}
