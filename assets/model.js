
const BASELINES = {
  neighborhoods: {
    "Gueliz":    { Studio:{adr:500, occ:58}, "1BR":{adr:650, occ:57}, "2BR":{adr:780, occ:55} },
    "Hivernage": { Studio:{adr:560, occ:60}, "1BR":{adr:720, occ:59}, "2BR":{adr:900, occ:57} },
    "Medina":    { Studio:{adr:520, occ:56}, "1BR":{adr:680, occ:55}, "2BR":{adr:820, occ:53} },
    "Palmeraie": { Studio:{adr:540, occ:57}, "1BR":{adr:700, occ:56}, "2BR":{adr:850, occ:54} },
  },
  varPerStay: {"Studio":190, "1BR":210, "2BR":240},
  avgStayNights: 3.0,
  cohostFeePct: 22,
  opsPenalties: {
    "noise":    { adr:0.03, occ:0.06, label:"Noise-sensitive building" },
    "stairs":   { adr:0.02, occ:0.04, label:"Stairs only (no elevator)" },
    "parking":  { adr:0.02, occ:0.03, label:"Parking is difficult" },
    "gated":    { adr:0.01, occ:0.02, label:"Gated / complex access" },
    "maze":     { adr:0.01, occ:0.03, label:"Hard-to-find / maze-like" },
    "noself":   { adr:0.02, occ:0.04, label:"No self check-in (handoff)" },
    "delicate": { adr:0.00, occ:0.01, label:"Delicate finishes (extra care)" }
  }
};
function fmt(n){return (Math.round(n)).toLocaleString();}
function money(n){return isFinite(n)?fmt(n):"—";}
function staysPerMonth(occPct, avg){return (30*(occPct/100))/avg;}
function applyOps(adr, occ, keys){
  let am=1, om=1; for(const k of keys){ const p=BASELINES.opsPenalties[k]; if(p){am*=(1-p.adr); om*=(1-p.occ);} }
  return {adr:adr*am, occ:occ*om};
}
function calcCohost({nbh, unit, internet, insurance, hoa, feePct, opsKeys}){
  const base = BASELINES.neighborhoods[nbh]?.[unit]; if(!base) return null;
  const adj = applyOps(base.adr, base.occ, opsKeys);
  const gross = adj.adr * 30 * (adj.occ/100);
  const stays = staysPerMonth(adj.occ, BASELINES.avgStayNights);
  const varPerStay = BASELINES.varPerStay[unit]||0;
  const varTotal = varPerStay * stays;
  const fixed = (internet||0)+(insurance||0)+(hoa||0);
  const fee = (feePct/100)*gross;
  const ownerNet = gross - fee - varTotal - fixed;
  const baseGross = base.adr * 30 * (base.occ/100);
  const baseStays = staysPerMonth(base.occ, BASELINES.avgStayNights);
  const baseVar = varPerStay * baseStays;
  const baseFee = (feePct/100)*baseGross;
  const baseOwnerNet = baseGross - baseFee - baseVar - fixed;
  return {gross, stays, varPerStay, varTotal, fixed, fee, ownerNet, baseOwnerNet};
}
function calcLease({nbh, unit, opsKeys, amortizeMonthly=0}){
  const base = BASELINES.neighborhoods[nbh]?.[unit]; if(!base) return null;
  const adj = applyOps(base.adr, base.occ, opsKeys);
  const gross = adj.adr * 30 * (adj.occ/100);
  const stays = staysPerMonth(adj.occ, BASELINES.avgStayNights);
  const varPerStay = BASELINES.varPerStay[unit]||0;
  const varTotal = varPerStay * stays;
  const fixed = 420;
  const marginPct = (opsKeys.length>=3)?0.14:0.12;
  const targetMargin = marginPct * gross;
  const rentCap = gross - varTotal - fixed - targetMargin - (amortizeMonthly||0);
  const offer = 0.95 * rentCap;
  return {gross, stays, varPerStay, varTotal, fixed, targetMargin, rentCap, offer, amort:(amortizeMonthly||0)};
}
function q(s,r=document){return r.querySelector(s)}; function qa(s,r=document){return Array.from(r.querySelectorAll(s))};
