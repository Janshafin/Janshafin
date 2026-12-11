// Builds every figure of the catalogue in a light and a dark version:  node build.mjs [name]
// Figures are drawn on a 1600-unit page and display at roughly half that on GitHub, so the
// smallest type here is 19 units (about 10 px on screen). Every number is quoted from the
// project's own README.
import { writeFileSync, mkdirSync } from 'node:fs';
import { Sheet } from './lib.mjs';

const OUT = new URL('../assets/', import.meta.url);
const W = 1600, L = 80, R = 1520;

// Type scale.
const CAPS = { size: 20, track: 3.4, cls: 'm' };          // small capitals: labels
const NOTE = { font: 'italic', size: 26, cls: 'm' };      // annotations
const NUM = { font: 'mono', size: 24 };                   // figures and identifiers

const caps = (s, str, x, y, o = {}) => s.text(str, x, y, { ...CAPS, ...o });
const note = (s, str, x, y, o = {}) => s.text(str, x, y, { ...NOTE, ...o });
const stat = (s, n, label, x, y) => { const w = s.text(n, x, y, NUM); note(s, label, x + w + 16, y); };

// The catalogue page every lot shares: lot line, condition stamp, title, line, caption.
function page(h, { lot, event, stamp, title, sub, caption }) {
  const s = new Sheet(W, h);
  const w = caps(s, lot, L, 64, { cls: 'i' });
  caps(s, `—  ${event}`, L + w + 18, 64);
  // The condition stamp: where the project stands on the evidence ladder, in its own words.
  const sw = s.measure(stamp, { size: 19, track: 3 });
  const lw = s.measure('CONDITION', { size: 17, track: 3 });
  s.rect(R - sw - lw - 62, 33, sw + lw + 62, 46, { cls: 'sa', sw: 2 });
  s.text('CONDITION', R - sw - lw - 40, 63, { size: 17, track: 3, cls: 'm' });
  s.text(stamp, R - 22, 64, { size: 19, track: 3, cls: 'a', anchor: 'end' });
  s.line(L, 100, R, 100, { cls: 'sr', w: 1.4 });
  s.text(title, L - 6, 256, { font: 'display', size: 150 });
  note(s, sub, L, 322, { size: 38 });
  s.line(L, h - 158, R, h - 158, { cls: 'sr', w: 1.4 });
  s.para(caption, L, h - 108, 1360, { ...NOTE, leading: 38 });
  return s;
}

// ───────────────────────────── 01 BREAKWATER
function breakwater() {
  const s = page(1160, {
    lot: 'LOT 01', event: 'ETHGLOBAL AGENTIC MARKETS · DEC 2026', stamp: 'DEMONSTRATED · SEPOLIA',
    title: 'Breakwater', sub: 'A Uniswap v4 hook. Say it before you change it.',
    caption: 'Fig. 1 — Replays of the DOT and GALA attack patterns on Sepolia, with the project’s own test tokens. The hookless twins lost 96.21% and 9.06% of their stablecoin side; the same trades against Breakwater pools reverted.',
  });
  const top = 492, base = 830, H = base - top, cw = 112;
  caps(s, 'STABLECOIN SIDE, AFTER THE ATTACK', L, 410);
  s.line(L, base, 820, base, { w: 2.4 });
  const lost = (x, frac, label) => {
    const g = H * frac;
    s.rect(x, top, cw, g, { cls: 'sa', sw: 2, dash: '6 7' });
    s.hatch(x, top + g, cw, H - g); s.line(x, top + g, x + cw, top + g, { w: 2.4 });
    s.text(label, x + cw / 2, top - 20, { ...NUM, size: 26, cls: 'a', anchor: 'middle' });
    caps(s, 'NO HOOK', x + cw / 2, base + 40, { anchor: 'middle', size: 18 });
  };
  const held = (x, err) => {
    s.hatch(x, top, cw, H); s.line(x, top, x + cw, top, { w: 2.4 });
    s.text(err, x + cw / 2, top - 20, { ...NUM, size: 21, anchor: 'middle' });
    caps(s, 'BREAKWATER', x + cw / 2, base + 40, { anchor: 'middle', size: 18, cls: 'i' });
  };
  lost(L + 20, 0.9621, '−96.21%'); held(L + 190, 'ControlDrift');
  lost(L + 450, 0.0906, '−9.06%'); held(L + 620, 'VelocityExceeded');
  note(s, 'DOT / Hyperbridge pattern', L + 20, base + 92, { cls: 'i' });
  note(s, 'GALA pattern, mint above cap', L + 450, base + 92, { cls: 'i' });

  // Pool states, as the hook implements them.
  const X = 940, P = 1300, y1 = 520, y2 = 712;
  caps(s, 'POOL STATES', X, 410);
  const node = (t, x, y, acc) => { s.dot(x + 6, y - 8, 6, acc ? 'fa' : 'fi'); s.text(t, x + 24, y, { size: 22, track: 2.6, cls: acc ? 'a' : 'i' }); };
  node('ACTIVE', X, y1); node('PENDING', P, y1); node('QUARANTINED', X, y2, 1); node('EXIT_ONLY', P, y2, 1);
  s.arrow(1092, y1 - 22, 1282, y1 - 22); note(s, 'announced in ENS', 1187, y1 - 42, { anchor: 'middle', size: 24 });
  s.arrow(1282, y1 + 8, 1092, y1 + 8); note(s, 'promoted after T', 1187, y1 + 46, { anchor: 'middle', size: 24 });
  s.arrow(X + 6, y1 + 20, X + 6, y2 - 34, { cls: 'sa' }); note(s, 'unannounced drift', X + 24, 624, { cls: 'a', size: 24 });
  s.arrow(1196, y2 - 34, 1196, y1 + 66, { cls: 'sm', dash: '6 7' }); note(s, 'reopen()', 1212, 624, { size: 24 });
  s.arrow(1186, y2 - 8, 1282, y2 - 8, { cls: 'sa' });
  s.line(X, 790, R, 790, { w: 2.4 });
  caps(s, 'LP EXIT — NEVER BLOCKED BY THE HOOK', X, 826, { size: 18, cls: 'i' });
  stat(s, '331/331', 'Sepolia verifier checks', X, 900);
  stat(s, '253', 'Foundry tests, four profiles, all green', X, 944);
  return s;
}

// ───────────────────────────── 02 FLASHARB
function flasharb() {
  const s = page(1060, {
    lot: 'LOT 02', event: 'ETHGLOBAL MUMBAI · 2026', stamp: 'TESTED · LOCAL AND FORK',
    title: 'flasharb', sub: 'Flash arbitrage between Uniswap v4 and 1inch Aqua.',
    caption: 'Fig. 2 — The executor’s deltas through one arbitrage, schematic and not to scale. The PoolManager reverts the whole transaction unless every delta nets to zero, so a bad arb costs only gas.',
  });
  const x0 = 290, cw = 250, sig = x0 + cw * 4 + 70;
  caps(s, 'INSIDE ONE POOLMANAGER.UNLOCK', x0, 410);
  s.path(`M${x0} 438V428H${sig + 60}V438`, { cls: 'sm', w: 1.6 });
  ['swap on v4', 'SwapVM router', 'take, push', 'settle'].forEach((t, i) => {
    s.text(`${i + 1}`, x0 + i * cw, 482, { ...NUM, cls: 'a' });
    note(s, t, x0 + i * cw + 26, 482, { cls: 'i' });
  });
  note(s, 'Σ Δ', sig, 482, { cls: 'a', anchor: 'middle', size: 30 });
  // Executor's view: negative = owed to the PoolManager, positive = credited to the executor.
  const D = { WETH: [-1, 0, 0, 1], USDC: [1, 0, -1, 0] };
  Object.entries(D).forEach(([tok, ds], r) => {
    const y = 580 + r * 120;
    caps(s, tok, L, y + 8, { size: 22, cls: 'i' });
    s.line(x0 - 30, y + 46, sig + 60, y + 46, { cls: 'sr', w: 1.4 });
    ds.forEach((d, i) => {
      const cx = x0 + i * cw + 100, len = Math.abs(d) * 90;
      s.line(cx, y - 26, cx, y + 26, { cls: 'sm', w: 1.6 });
      if (d < 0) s.hatch(cx - len, y - 14, len, 28);
      if (d > 0) s.rect(cx, y - 14, len, 28, { w: 2 });
    });
    s.text('0', sig, y + 18, { font: 'display', size: 64, cls: 'a', anchor: 'middle' });
  });
  note(s, 'WETH arrives from Aqua', x0 + cw + 100, 642, { anchor: 'middle', size: 22 });
  s.hatch(L, 806, 34, 20); caps(s, 'OWED', L + 48, 824, { size: 18 });
  s.rect(L + 160, 806, 34, 20, { w: 2 }); caps(s, 'CREDITED', L + 208, 824, { size: 18 });
  stat(s, '219,380', 'gas, first arb', 1010, 806);
  stat(s, '185,148', 'gas, later arbs', 1010, 850);
  return s;
}

// ───────────────────────────── 03 ADGENT
function adgent() {
  const s = page(1040, {
    lot: 'LOT 03', event: 'PAYPAL AI HACKATHON · 2026', stamp: 'TESTED · PAYPAL SIMULATOR',
    title: 'ADGENT', sub: 'Ads inside AI shopping agents, paid only on a settled sale.',
    caption: 'Fig. 3 — How a sale settles in the default payouts mode. Without sandbox keys a built-in simulator answers the same PayPal calls; the 600-buyer transaction graph is synthetic seed data.',
  });
  const y = 560, st = [['click', 'sponsored offer'], ['order', 'Orders v2'], ['approve', 'on PayPal'], ['capture', 'fee booked'], ['hold', 'refund window'], ['payout', 'Payouts batch']];
  const gap = (R - L - 12) / (st.length - 1);
  caps(s, 'THE MONEY PATH', L, 410);
  s.line(L + 6, y, R - 6, y, { w: 2.4 });
  st.forEach(([a, b], i) => {
    const x = L + 6 + i * gap, anchor = i === 0 ? 'start' : i === st.length - 1 ? 'end' : 'middle';
    s.dot(x, y, 9, i === 3 ? 'fa' : 'fi');
    s.text(a, x, y - 34, { font: 'serif', size: 44, anchor, cls: i === 3 ? 'a' : 'i' });
    note(s, b, x, y + 50, { anchor });
  });
  const xc = L + 6 + 3 * gap, xp = L + 6 + 5 * gap;
  s.path(`M${xc} ${y + 76}V${y + 114}H${xp - 60}V${y + 76}`, { cls: 'sa', dash: '6 7' });
  note(s, 'a refund at any point reverses the fee', (xc + xp - 60) / 2, y + 152, { cls: 'a', anchor: 'middle' });
  caps(s, 'OFFERS ARE RANKED', L, 808);
  s.text('relevance × (1 + bid) × trust', L, 862, { font: 'italic', size: 42 });
  stat(s, '69', 'tests, ten of them prompt-injection attacks', 940, 818);
  stat(s, '10%', 'holdout on every campaign', 940, 862);
  return s;
}

// ───────────────────────────── 04 BLUE CARBON MRV
function bluecarbon() {
  const s = page(1060, {
    lot: 'LOT 04', event: 'ETHEREUM SEPOLIA', stamp: 'CONTRACT DEPLOYED · SEPOLIA',
    title: 'Blue Carbon MRV', sub: 'A registry for mangrove restoration, scored from orbit.',
    caption: 'Fig. 4 — Vegetation index at planting and after restoration, as development mode simulates it (MOCK_NDVI, labelled is_simulated). Live mode reads Sentinel-2 L2A. Credits are written to the BlueCarbonCredit ERC-20 at 0x815F…9442.',
  });
  const a0 = L, a1 = 840, y = 700, sx = (v) => a0 + v * (a1 - a0);
  caps(s, 'NDVI = (B08 − B04) / (B08 + B04)', L, 410);
  s.line(a0, y, a1, y, { w: 2.4 });
  for (let k = 0; k <= 10; k++) {
    s.line(sx(k / 10), y, sx(k / 10), y + (k % 5 ? 12 : 22), { w: 1.6 });
    if (k % 5 === 0) s.text((k / 10).toFixed(1), sx(k / 10), y + 58, { ...NUM, cls: 'm', anchor: 'middle' });
  }
  const band = (v0, v1, hgt, pat, cls) => { s.hatch(sx(v0), y - hgt, sx(v1) - sx(v0), hgt, pat); s.rect(sx(v0), y - hgt, sx(v1) - sx(v0), hgt, { cls }); };
  band(0.18, 0.25, 90, 'hm', 'sm'); band(0.52, 0.65, 200, 'hi', 'si');
  note(s, 'at planting', sx(0.215), y - 110, { anchor: 'middle' });
  note(s, 'restored canopy', sx(0.585), y - 222, { anchor: 'middle', cls: 'i' });
  const X = 960;
  caps(s, 'ELIGIBLE ONLY WITH', X, 410);
  s.text('score ≥ 75, high confidence, 0 flags', X, 464, { font: 'italic', size: 34 });
  caps(s, 'CREDIT LIFECYCLE', X, 560);
  ['Registered', 'Provisional', 'Released'].forEach((t, i) => {
    const yy = 620 + i * 64;
    s.dot(X + 8, yy - 12, 7); if (i) s.line(X + 8, yy - 58, X + 8, yy - 22, { w: 2 });
    s.text(t, X + 34, yy, { font: 'serif', size: 40 });
  });
  s.path(`M${X + 1} 672H${X - 26}V${812}H${X + 1}`, { cls: 'sa', dash: '6 6' });
  s.dot(X + 8, 812 - 0, 7, 'fa'); s.text('Disputed', X + 34, 824, { font: 'serif', size: 40, cls: 'a' });
  return s;
}

// ───────────────────────────── 05 CUSTODIAN
function custodian() {
  const s = page(1040, {
    lot: 'LOT 05', event: 'DORAHACKS AGENT ECONOMY · SEP 2026', stamp: 'TESTED · MOCK MODE',
    title: 'Custodian', sub: 'A treasury run by five agents, with one hard boundary.',
    caption: 'Fig. 5 — Five agents with strict privilege isolation. Reasoning may be probabilistic; the boundary where it meets a money transfer is not. The repo’s live-transaction proof is still a placeholder.',
  });
  const y = 590, ag = [['Signal', 'LLM, read-only'], ['Strategist', 'LLM, writes intents'], ['Policy', 'rules, fail-closed'], ['Execution', 'holds the only key'], ['Audit', 'HMAC ledger']];
  const ws = ag.map(([a]) => s.measure(a, { font: 'serif', size: 50 }));
  const gapw = (R - L - ws.reduce((a, b) => a + b, 0)) / 4;
  let x = L; const xs = ws.map((w) => { const v = x; x += w + gapw; return v; });
  const gate = xs[2] - gapw / 2;
  s.path(`M${L} 450V438H${gate - 24}V450`, { cls: 'sm', w: 1.6 }); caps(s, 'PROBABILISTIC', L, 414);
  s.path(`M${gate + 24} 450V438H${R}V450`, { cls: 'si', w: 1.6 }); caps(s, 'DETERMINISTIC', gate + 24, 414, { cls: 'i' });
  ag.forEach(([a, b], i) => {
    s.text(a, xs[i], y, { font: 'serif', size: 50, cls: i === 2 ? 'a' : 'i' });
    note(s, b, i === 4 ? R : xs[i], y + 46, { anchor: i === 4 ? 'end' : 'start' });
    if (i < 4) s.arrow(xs[i] + ws[i] + 16, y - 16, xs[i + 1] - 16, y - 16, { cls: i < 1 ? 'sm' : 'si', dash: i < 1 ? '6 7' : undefined });
  });
  s.line(gate, 486, gate, 700, { cls: 'sa', w: 4 });
  s.arrow(gate, 700, gate, 780, { cls: 'sa', w: 2 });
  note(s, '4 malicious intents stop here', gate + 20, 776, { cls: 'a' });
  stat(s, '19', 'tests, under 400 ms', 1110, 776);
  stat(s, 'HMAC-SHA256', 'append-only', 1110, 820);
  return s;
}

// ───────────────────────────── 06 TRUSTLINE
function trustline() {
  const s = page(1060, {
    lot: 'LOT 06', event: 'ETHONLINE · 2026', stamp: 'PARTIAL · SEPOLIA',
    title: 'TrustLine', sub: 'Agents prove they can pay, without showing what they hold.',
    caption: 'Fig. 6 — The design: a confidential workflow sees the balance and the price and lets one bit out. The status table is the repo’s own; today the enclave is simulated.',
  });
  const ex = 330, ey = 470, ew = 330, eh = 250;
  caps(s, 'CONFIDENTIAL WORKFLOW', ex, 440);
  s.rect(ex, ey, ew, eh, { w: 2.4 }); s.hatch(ex + 14, ey + 14, ew - 28, eh - 28, 'hm');
  s.fill(ex + 40, ey + 96, ew - 80, 58);
  s.text('balance ≥ deal', ex + ew / 2, ey + 136, { ...NUM, anchor: 'middle' });
  note(s, 'balance', L, ey + 78, { cls: 'i' }); s.arrow(L + 110, ey + 70, ex - 14, ey + 70);
  note(s, 'price', L, ey + 188, { cls: 'i' }); s.arrow(L + 110, ey + 180, ex - 14, ey + 180);
  s.arrow(ex + ew + 14, ey + eh / 2, ex + ew + 126, ey + eh / 2, { cls: 'sa', w: 2.4 });
  note(s, 'one bit', ex + ew + 70, ey + eh / 2 - 20, { cls: 'a', anchor: 'middle', size: 24 });
  s.text('SETTLE', ex + ew + 142, ey + eh / 2 - 6, { size: 22, track: 2.6, cls: 'a' });
  s.text('INSUFFICIENT', ex + ew + 142, ey + eh / 2 + 30, { size: 22, track: 2.6, cls: 'm' });
  const rows = [['Privy wallet', 'VERIFIED'], ['Testnet payment', 'VERIFIED'], ['Duplicate protection', 'VERIFIED'], ['Amount integrity', 'VERIFIED'],
    ['Bazantic, x402, policy', 'PARTIAL'], ['Chainlink CRE, enclave', 'SIMULATED'], ['DealRegistry', 'MOCKED']];
  const X = 1040;
  caps(s, 'STATUS, FROM THE REPO', X, 410);
  rows.forEach(([a, b], i) => {
    const yy = 470 + i * 50;
    const wa = note(s, a, X, yy, { cls: 'i' });
    const wb = s.measure(b, { size: 17, track: 2.6 });
    s.line(X + wa + 12, yy - 6, R - wb - 12, yy - 6, { cls: 'sr', w: 1.6, dash: '1.5 7' });
    s.text(b, R, yy, { size: 17, track: 2.6, anchor: 'end', cls: b === 'VERIFIED' ? 'i' : 'a' });
  });
  return s;
}

// ───────────────────────────── COVER
function cover() {
  const s = new Sheet(W, 900);
  caps(s, 'CATALOGUE RAISONNÉ', L, 64);
  caps(s, 'WORKS · 2026', R, 64, { anchor: 'end' });
  s.line(L, 90, R, 90, { cls: 'sr', w: 1.4 });
  s.text('Jan Shafin', L - 12, 350, { font: 'hero', size: 250 });
  s.para('Ethereum systems where autonomous agents can act, and can’t cheat. Six works, each catalogued with its provenance and an honest condition report.', L, 452, 900, { font: 'italic', size: 38, leading: 52, cls: 'm' });
  ['WEB3 DEVELOPER', 'CREATIVE DIRECTOR', 'CULTURE + CODE'].forEach((t, i) => caps(s, t, R, 452 + i * 40, { anchor: 'end', cls: 'i' }));
  s.line(L, 640, R, 640, { w: 2.4 });
  const lots = [['01', 'Breakwater', 'DEMONSTRATED'], ['02', 'flasharb', 'TESTED'], ['03', 'ADGENT', 'SIMULATOR'], ['04', 'Blue Carbon', 'DEPLOYED'], ['05', 'Custodian', 'MOCK MODE'], ['06', 'TrustLine', 'PARTIAL']];
  const cw = (R - L) / 6;
  lots.forEach(([n, t, c], i) => {
    const x = L + i * cw;
    if (i) s.line(x - 16, 670, x - 16, 840, { cls: 'sr', w: 1.4 });
    s.text(n, x, 712, { ...NUM, cls: 'a' });
    s.text(t, x, 772, { font: 'serif', size: 40 });
    caps(s, c, x, 818, { size: 17 });
  });
  return s;
}

const FIGS = {
  cover: [cover, 'Jan Shafin — catalogue raisonné, works 2026'],
  'lot-01-breakwater': [breakwater, 'Lot 01, Breakwater'],
  'lot-02-flasharb': [flasharb, 'Lot 02, flasharb'],
  'lot-03-adgent': [adgent, 'Lot 03, ADGENT'],
  'lot-04-blue-carbon-mrv': [bluecarbon, 'Lot 04, Blue Carbon MRV'],
  'lot-05-custodian': [custodian, 'Lot 05, Custodian'],
  'lot-06-trustline': [trustline, 'Lot 06, TrustLine'],
};

mkdirSync(OUT, { recursive: true });
const only = process.argv[2];
for (const [name, [fn, title]] of Object.entries(FIGS)) {
  if (only && !name.includes(only)) continue;
  for (const theme of ['light', 'dark']) {
    const svg = fn().svg(theme, title);
    writeFileSync(new URL(`${name}.${theme}.svg`, OUT), svg);
    console.log(`${name}.${theme}.svg  ${(svg.length / 1024).toFixed(1)} KB`);
  }
}
