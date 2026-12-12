// Clases de Tailwind del panel admin (en un solo lugar, sin CSS global)
export const ui = {
  input:
    "block w-full rounded-lg border border-[#cfd5df] bg-white px-3 py-2.5 text-[15px] leading-relaxed text-[#1f2937] shadow-sm transition placeholder:text-[#9aa3b2] focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20",
  label: "mb-1.5 block text-[13px] font-semibold text-[#374151]",
  hint: "mt-1 block text-xs text-[#6b7280]",
  card: "rounded-xl border border-[#e3e7ee] bg-white p-5 shadow-sm",
  btn: "inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-navy disabled:opacity-60",
  btnGhost:
    "inline-flex items-center gap-1.5 rounded-lg border border-[#cfd5df] bg-white px-3 py-1.5 text-[13px] font-medium text-[#374151] transition hover:border-primary hover:text-primary",
  btnDanger:
    "inline-flex items-center gap-1.5 rounded-lg border border-[#f1c4c4] bg-white px-3 py-1.5 text-[13px] font-medium text-red-600 transition hover:border-red-500 hover:bg-red-50",
};
