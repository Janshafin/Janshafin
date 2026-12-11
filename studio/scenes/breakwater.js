// LOT 01, BREAKWATER. The ReplayDOT result from the repo's Sepolia run, built as two basins of
// gold (pool liquidity). The same attack (a row of dark blocks: an admin set with no notice, then
// a swap) rolls toward both. The hookless twin has no wall: its gold drains to 3.79%
// (9621 bps lost). The protected pool sits behind a plaster breakwater: the attack reverts with
// ControlDrift and rolls back. The overlay counters are driven by the same clock as the shader.
import { kleinPlate } from "./klein.js";

const GLSL = /* glsl */ `
const float U = .30;
const vec2 BL = vec2(0., 0.);          // hookless basin centre (x, z)
const vec2 BR = vec2(2.4, 0.);         // protected basin centre
const float HALF = .75;                // basin interior half-size: 5 x 5 blocks
const float FULL = 3.;                 // full gold level, in blocks
const float LEFT = .0379;              // what the hookless twin kept: 100% - 96.21%

float sq(float x){ return x * x; }

// the loop: attack rises .04-.10, rolls in .10-.34, strikes .34; drain .34-.58; hold; refill .86-1
float waveZ(float lane, float t){
  float zs = 2.05, zl = .98, zr = 1.42;        // start, hookless rim, protected wall face
  float roll = ease((t - .10) / .24);
  if(lane < .5) return mix(zs, zl, roll);
  // protected: strike the wall, then recoil out, damped, to where it started
  float k = max(t - .34, 0.) / .22;
  float back = t < .34 ? 0. : (1. - exp(-4. * k)) + .06 * exp(-3. * k) * sin(k * 14.);
  return mix(mix(zs, zr, roll), zs, clamp(back, -.2, 1.05));
}
float waveY(float lane, float t){
  // rises out of the floor, then sinks: into the drained basin's rim, or back at its start line
  float up = ease((t - .04) / .06);
  float down = lane < .5 ? ease((t - .40) / .08) : ease((t - .62) / .08);
  return (up - down - 1.) * U;
}
float drained(vec2 cell, float t){
  // the hookless twin loses its gold column by column, front rows first, then refills
  float lag = (1. - (cell.y + 2.5) / 5.) * .10 + hash12(cell + 7.) * .07;
  float d = ease((t - .35 - lag) / .10);
  float refill = ease((t - .86 - hash12(cell + 3.) * .06) / .08);
  return d * (1. - refill);
}
float level(vec2 cell, float lane, float t){
  if(lane > .5) return FULL * U;
  return mix(FULL, FULL * LEFT, drained(cell, t)) * U;
}

float sdShell(vec3 p, vec2 c){
  // a basin rim: plaster frame one block high, half a block thick
  vec3 q = vec3(p.x - c.x, p.y - U * .5, p.z - c.y);
  float outer = sdBox(q, vec3(HALF + U * .5, U * .5, HALF + U * .5));
  float inner = sdBox(q, vec3(HALF, U, HALF));
  return max(outer, -inner);
}
float bounds(vec3 p){
  return sdBox(p - vec3(1.2, .6, .9), vec3(2.55, .8, 2.2));
}
vec2 gold(vec3 p, vec2 c, float lane){
  vec2 res = vec2(1e5, 2.);
  vec2 l = p.xz - c + HALF;                    // 0..1.5 across the basin
  vec2 id0 = floor(l / U);
  for(int j = -1; j <= 1; j++) for(int i = -1; i <= 1; i++){
    vec2 id = clamp(id0 + vec2(i, j), 0., 4.);
    vec2 q = l - (id + .5) * U;
    float h = level(id - 2., lane, uT);
    float d = sdBox(vec3(q.x, p.y - h * .5, q.y), vec3(U * .5, h * .5, U * .5));
    res.x = min(res.x, d);
  }
  return res;
}
vec2 wave(vec3 p, float lane, float cx){
  float z = waveZ(lane, uT), y = waveY(lane, uT);
  float x0 = cx - HALF - U;                      // seven cubes span the basin and its rim
  float i0 = clamp(floor((p.x - x0) / U), 0., 6.);
  float d = 1e5;
  for(int k = -1; k <= 1; k++){
    float i = clamp(i0 + float(k), 0., 6.);
    float jit = (hash12(vec2(i, lane * 9.)) - .5) * .10;   // a ragged front, not a ruler
    vec3 q = p - vec3(x0 + (i + .5) * U, y + U * .5, z + jit);
    d = min(d, sdRBox(q, vec3(U * .46), .015));
  }
  return vec2(d, 3.);
}
vec2 map(vec3 p){
  vec2 res = vec2(p.y, 0.);
  if(bounds(p) > .3) return res;
  res = opU(res, vec2(sdShell(p, BL), 1.));
  res = opU(res, vec2(sdShell(p, BR), 1.));
  res = opU(res, gold(p, BL, 0.));
  res = opU(res, gold(p, BR, 1.));
  // the breakwater: a plaster wall two blocks high in front of the protected basin
  res = opU(res, vec2(sdBox(p - vec3(BR.x, U, 1.11), vec3(HALF + U * .5, U, U * .5)), 1.));
  res = opU(res, wave(p, 0., BL.x));
  res = opU(res, wave(p, 1., BR.x));
  return res;
}
void cam(float t, out vec3 ro, out vec3 ta, out float zoom){
  float a = 6.28318 * t;
  ro = vec3(-.9 + .2 * sin(a), 3.4, 5.6 + .1 * cos(a));
  ta = vec3(.05, .3, .55);
  zoom = 2.45;
}`;

// overlay state, from the same clock as the shader (kept in step with drained() above, averaged)
const ease = (x) => { x = Math.min(Math.max(x, 0), 1); return x * x * (3 - 2 * x); };
function remaining(t) {
  const d = ease((t - 0.40) / 0.16) * (1 - ease((t - 0.88) / 0.08));
  return 100 - 96.21 * d;
}

export default {
  w: 1200, h: 660, frames: 90, fps: 20,
  html: `
  <div class="k">
    <div class="k-top"><span>Lot 01</span><span>ETHGlobal Agentic Markets 2026</span><span class="r">Uniswap v4 · ENSv2 · Sepolia</span></div>
    <h2 class="lot-name">Breakwater</h2>
    <p class="lot-sub">A Uniswap v4 hook. A swap reverts when the token’s admins, minters or code change without the issuer’s public notice. The hook never blocks the LP exit.</p>
    <div class="tag" style="left:44px;bottom:118px"><b id="bw-left">100.00%</b>Hookless twin</div>
    <div class="tag" style="left:250px;bottom:118px"><b class="g">100.00%</b>Behind the hook</div>
    <div class="tag" style="left:44px;bottom:196px">Liquidity left in the pool</div>
    <div class="bw-revert" id="bw-revert">swap reverted · <i>ControlDrift(1)</i></div>
    <div class="k-foot"><span>Demonstrated · Sepolia</span><span>331 / 331 verifier checks</span><span>Replay: DOT pattern</span></div>
  </div>`,
  setup: async ({ canvas, w, h, dpr, ui }) => {
    const plate = await kleinPlate({ canvas, w, h, dpr, glsl: GLSL, step: 1.0, grid: [-0.75, -0.75] });
    const left = ui.querySelector("#bw-left"), rev = ui.querySelector("#bw-revert");
    return {
      frame(t) {
        left.textContent = remaining(t).toFixed(2) + "%";
        rev.style.opacity = t > 0.345 && t < 0.84 ? "1" : "0";
        plate.frame(t);
      },
    };
  },
};
