export const MONTHS_DE = [
  "Januar","Februar","März","April","Mai","Juni",
  "Juli","August","September","Oktober","November","Dezember",
];

let _idCounter = 0;
export const newId = () => `row_${Date.now()}_${_idCounter++}_${Math.random().toString(36).slice(2, 8)}`;

export const emptyRow = () => ({
  id: newId(),
  datum: "",
  von: "",
  bis: "",
  rg_ec_pp: "",
  fp: "",
  ea: "",
  taxameter: "",
  notiz: "",
});

export const parseEuro = (v) => {
  if (!v && v !== 0) return null;
  const n = parseFloat(String(v).replace(",", "."));
  return isNaN(n) ? null : n;
};

export const fmtEuro = (v) => {
  const n = parseEuro(v);
  if (n === null) return "";
  return n.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

export const calcHours = (von, bis) => {
  if (!von || !bis) return null;
  const [vh, vm] = von.split(":").map(Number);
  const [bh, bm] = bis.split(":").map(Number);
  if (isNaN(vh) || isNaN(vm) || isNaN(bh) || isNaN(bm)) return null;
  let mins = (bh * 60 + bm) - (vh * 60 + vm);
  if (mins < 0) mins += 24 * 60;
  return mins;
};

export const fmtMins = (mins) => {
  if (mins === null) return "";
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h}:${String(m).padStart(2, "0")}`;
};
