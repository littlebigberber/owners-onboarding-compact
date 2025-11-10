
(function(){
  const M = window.DRP_MODEL;

  function clamp01(x){ return Math.max(0, Math.min(1, x)); }

  function buildNeighborhoodSelect(sel){
    sel.innerHTML = "";
    Object.keys(M.neighborhoods).forEach(n => {
      const opt = document.createElement("option");
      opt.value = n; opt.textContent = n;
      sel.appendChild(opt);
    });
  }
  function buildUnitSelect(sel){
    sel.innerHTML = "";
    ["Studio","1BR","2BR"].forEach(u => {
      const opt = document.createElement("option");
      opt.value = u; opt.textContent = u;
      sel.appendChild(opt);
    });
  }
  function buildOpsStops(container){
    container.innerHTML = "";
    M.opsStops.forEach(stop => {
      const id = "op_"+stop.id;
      const row = document.createElement("label");
      row.style.display = "flex";
      row.style.alignItems = "center";
      row.style.gap = "10px";
      row.innerHTML = `<input type="checkbox" id="${id}"><span>${stop.label}</span>`;
      container.appendChild(row);
    });
  }
  function selectedStops(){
    return M.opsStops.filter(s => document.getElementById("op_"+s.id)?.checked);
  }
  function penaltiesFromStops(stops){
    let adrMul = 1.0, occMul = 1.0;
    stops.forEach(s => { adrMul *= (1 - s.adrPenalty); occMul *= (1 - s.occPenalty); });
    return { adrMul, occMul };
  }
  function expectedStays(occ, avgStayDays){
    const nightsPerMonth = 30.0 * occ; // occ = fraction 0..1
    return nightsPerMonth / avgStayDays;
  }
  function money(n){ return Number(n).toLocaleString(undefined, {maximumFractionDigits:0}); }
  function setKPI(id, val){ document.getElementById(id).textContent = (val==null? "—" : money(val)); }
  function setText(id, val){ document.getElementById(id).textContent = val==null? "—" : val; }

  // Cohost calculation
  function calcCohost({neigh, unit, internet, insurance, hoa, feePct}){
    const base = M.neighborhoods[neigh]?.[unit];
    if(!base) return null;
    const stops = selectedStops();
    const pen = penaltiesFromStops(stops);

    const adr0 = base.adr;
    const occ0 = base.occ;
    const avgStay0 = base.avgStay;

    const adr = Math.max(0, adr0 * pen.adrMul);
    const occ = clamp01(occ0 * pen.occMul);
    const stays = expectedStays(occ, avgStay0);
    const gross = adr * 30 * occ; // equivalently adr * stays * avgStay

    const cohostFee = gross * (feePct/100);
    const varPerStay = M.variablePerStay[unit] || 200;
    const varTotal = varPerStay * stays;
    const fixed = (internet?internet:0) + (insurance?insurance:0) + (hoa?hoa:0);
    const ownerNet = gross - cohostFee - varTotal - fixed;

    // base (without stops) for reference
    const staysBase = expectedStays(occ0, avgStay0);
    const grossBase = adr0 * 30 * occ0;
    const feeBase = grossBase * (feePct/100);
    const varBase = (M.variablePerStay[unit]||200) * staysBase;
    const baseNet = grossBase - feeBase - varBase - fixed;

    return {
      gross, stays, varTotal, cohostFee, fixed, ownerNet,
      baseNet
    };
  }

  // Lease calculation
  function calcLease({neigh, unit, stopsCount, internet, insurance, hoa, amortizeMonthly=0}){
    const cfg = M.leaseConfig;
    const base = M.neighborhoods[neigh]?.[unit];
    if(!base) return null;

    // Gross from baselines only (ops stops applied as penalties later to cap)
    const gross = base.adr * 30 * base.occ;
    const stays = expectedStays(base.occ, base.avgStay);
    const varPerStay = M.variablePerStay[unit] || 200;
    const varTotal = varPerStay * stays;
    const fixed = (internet?internet:0) + (insurance?insurance:0) + (hoa?hoa:0);

    let marginPct = cfg.targetMarginPct + (stopsCount>=3 ? cfg.opsRiskExtraPctIf3Plus : 0);
    let rentCap = gross - (gross * marginPct) - varTotal - fixed - amortizeMonthly;
    // Penalty to rent cap per stop
    rentCap *= Math.max(0, (1 - cfg.opsPenaltyPerStop*stopsCount));

    const offer = rentCap * (1 - cfg.bufferPct);
    return { gross, stays, varPerStay, varTotal, fixed, marginPct, rentCap, offer };
  }

  // Expose helpers
  window.DRP = {
    buildNeighborhoodSelect, buildUnitSelect, buildOpsStops,
    calcCohost, calcLease, selectedStops, money, setKPI, setText
  };
})();
