export const statuses = [
  "Belum mulai",
  "Aktif",
  "Tertahan",
  "Selesai",
  "Belum tuntas",
];
export const fields = {
  hak: "Nomor hak",
  su: "No. SU",
  nib: "NIB",
  kec: "Kecamatan",
  kel: "Kelurahan",
  kw: "KW awal",
  team: "Tim",
  pic: "PIC",
  stage: "Tahap",
  status: "Status",
  updated: "Pembaruan WIB",
  note: "Keterangan",
};
export function period(mode, date) {
  const size = { day: 10, month: 7, year: 4 }[mode];
  if (
    !size ||
    typeof date !== "string" ||
    !/^20\d\d-\d\d-\d\d$/.test(date) ||
    !Number.isFinite(Date.parse(date)) ||
    new Date(date).toISOString().slice(0, 10) !== date
  )
    throw Error("Periode tidak valid");
  const start =
    date.slice(0, size) + (size === 4 ? "-01-01" : size === 7 ? "-01" : "");
  const end = new Date(start);
  if (size === 4) end.setUTCFullYear(end.getUTCFullYear() + 1);
  else if (size === 7) end.setUTCMonth(end.getUTCMonth() + 1);
  else end.setUTCDate(end.getUTCDate() + 1);
  return [start, end.toISOString().slice(0, 10)];
}
