// RECORD. Every hackathon, one plinth each, with its true status. A block is set on each plinth
// in turn: plaster for an entry (built at the event), a gold stack of two for a finalist.
// Nothing is rounded up: no event here was won.
import { kleinPlate } from "./klein.js";
import { project, v3 } from "./place.js";

const EVENTS = [
  ["US Council Snapchat Hackathon", "Snapchat Lens", "Finalist · Top 10", 1],
  ["Meta PyTorch OpenEnv × Scaler SST", "Work-Life AI Environment", "Finalist · Grand Finale", 1],
  ["ETHGlobal Mumbai 2026", "flasharb", "Entry", 0],
  ["ETHGlobal ETHOnline 2026", "TrustLine", "Entry", 0],
  ["DoraHacks Agent Economy 2026", "Custodian", "Entry", 0],
  ["PayPal AI Hackathon 2026", "ADGENT", "Entry", 0],
  ["ETHGlobal Agentic Markets 2026", "BREAKWATER", "Entry", 0],
];
const W = 1200, H = 600, GAP = .7, X0 = -GAP * 3;
const RO = [-1.6, 1.8, 6.4], TA = [-1.5, .5, 0], ZOOM = 3.15;

const GLSL = /* glsl */ `
const float S = .16, GAP = ${GAP.toFixed(3)}, X0 = ${X0.toFixed(3)};
bool finalist(int i){ return i < 2; }
float bounds(vec3 p){ return sdBox(p - vec3(0., 1.4, 0.), vec3(2.6, 1.6, .5)); }
vec2 map(vec3 p){
  vec2 res = vec2(p.y, 0.);
  if(bounds(p) > .3) return res;
  for(int i = 0; i < 7; i++){
    float x = X0 + float(i) * GAP;
    res = opU(res, vec2(sdBox(p - vec3(x, .1, 0.), vec3(.27, .1, .27)), 1.));
    // each result rises out of its plinth in turn, holds, and sinks back so the record is set again
    float hgt = finalist(i) ? 4. * S : 2. * S;
    float tA = .06 + float(i) * .075;
    float y = .2 + S - (1. - ease((uT - tA) / .09)) * (hgt + .25) - ease((uT - .86 - float(i) * .012) / .1) * (hgt + .25);
    if(finalist(i)){
      res = opU(res, vec2(sdRBox(p - vec3(x, y, 0.), vec3(S), .012), 2.));
      res = opU(res, vec2(sdRBox(p - vec3(x, y + 2. * S, 0.), vec3(S), .012), 2.));
    } else {
      res = opU(res, vec2(sdRBox(p - vec3(x, y, 0.), vec3(S), .012), 1.));
    }
  }
  return res;
}
void cam(float t, out vec3 ro, out vec3 ta, out float zoom){ ro = ${v3(RO)}; ta = ${v3(TA)}; zoom = ${ZOOM.toFixed(3)}; }`;

const labels = EVENTS.map(([ev, build, status, fin], i) => {
  const p = project(RO, TA, ZOOM, [X0 + i * GAP, 0, 0.27], W, H);
  return `<div class="h-lab${fin ? " fin" : ""}" style="left:${(p.x - 48).toFixed(0)}px;top:${(p.y + 18).toFixed(0)}px">
    <b>${status}</b><span>${ev}</span><i>${build}</i></div>`;
}).join("");

export default {
  w: W, h: H, frames: 90, fps: 20,
  html: `
  <div class="k">
    <div class="k-top"><span>Record</span><span>Hackathons</span><span class="r">Finalist: chosen for the final round · Entry: built at the event</span></div>
    <h2 class="lot-name s">Hackathons</h2>
    <p class="lot-sub s">Most of my projects started at one: a team, a weekend and a deadline. Two finals so far, and nothing here is rounded up.</p>
    ${labels}
  </div>`,
  setup: ({ canvas, w, h, dpr }) => kleinPlate({ canvas, w, h, dpr, glsl: GLSL, step: 0.6 }),
};
