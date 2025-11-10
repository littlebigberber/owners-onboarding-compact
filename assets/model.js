
// Simple, self-contained model. No fetch calls.
// Adjust numbers here; everything else updates automatically.

window.DRP_MODEL = {
  neighborhoods: {
    "Gueliz": {
      "Studio":   { adr: 500, occ: 0.58, avgStay: 3.0 },
      "1BR":      { adr: 650, occ: 0.57, avgStay: 3.2 },
      "2BR":      { adr: 800, occ: 0.55, avgStay: 3.4 }
    },
    "Hivernage": {
      "Studio":   { adr: 600, occ: 0.60, avgStay: 2.9 },
      "1BR":      { adr: 780, occ: 0.58, avgStay: 3.1 },
      "2BR":      { adr: 980, occ: 0.56, avgStay: 3.2 }
    },
    "Medina": {
      "Studio":   { adr: 420, occ: 0.56, avgStay: 3.0 },
      "1BR":      { adr: 560, occ: 0.55, avgStay: 3.1 },
      "2BR":      { adr: 720, occ: 0.53, avgStay: 3.2 }
    },
    "Palmeraie": {
      "Studio":   { adr: 520, occ: 0.54, avgStay: 3.2 },
      "1BR":      { adr: 700, occ: 0.53, avgStay: 3.3 },
      "2BR":      { adr: 880, occ: 0.52, avgStay: 3.5 }
    }
  },

  // Variable ops cost per stay by unit (cleaning, linens, turnovers, etc.)
  variablePerStay: {
    "Studio": 190,
    "1BR": 230,
    "2BR": 270
  },

  defaultCohostFeePct: 22, // % of Gross

  // Lease offer knobs
  leaseConfig: {
    targetMarginPct: 0.12,       // desired gross margin before offer
    bufferPct: 0.05,             // discount buffer for negotiation (applied at the end as 95% of cap)
    opsPenaltyPerStop: 0.02,     // each Ops Stop reduces Rent Cap by 2%
    opsRiskExtraPctIf3Plus: 0.02 // additional 2% margin if 3+ stops
  },

  // Each stop applies a penalty to ADR and Occupancy (cohost pages only).
  // Tweak to taste.
  opsStops: [
    { id: "noise",   label: "Noise‑sensitive building",       adrPenalty: 0.04, occPenalty: 0.02 },
    { id: "stairs",  label: "Stairs only (no elevator)",      adrPenalty: 0.02, occPenalty: 0.01 },
    { id: "parking", label: "Parking is difficult",           adrPenalty: 0.03, occPenalty: 0.01 },
    { id: "hoa",     label: "Strict HOA / building rules",    adrPenalty: 0.03, occPenalty: 0.02 },
    { id: "gated",   label: "Gated/complex access (codes)",   adrPenalty: 0.02, occPenalty: 0.02 },
    { id: "maze",    label: "Hard-to-find address / maze-like", adrPenalty: 0.02, occPenalty: 0.02 },
    { id: "handoff", label: "No self check-in (handoff)",     adrPenalty: 0.02, occPenalty: 0.02 },
    { id: "delicate",label: "Delicate finishes (extra care)", adrPenalty: 0.03, occPenalty: 0.02 }
  ]
};
