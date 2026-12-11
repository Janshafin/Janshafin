// LOT 02, flasharb. One PoolManager.unlock drawn as a balance beam: a gold block crosses from the
// v4 side to the Aqua side and comes back. The beam must return to level (every delta nets to
// zero, or the whole transaction reverts), and the small block that falls out is the spread.
import { lot } from "./lot.js";

export default lot({
  no: "02", event: "ETHGlobal Mumbai 2026", stack: "Uniswap v4 · 1inch Aqua · SwapVM · Solidity",
  name: "flasharb",
  sub: "Atomic flash arbitrage between Uniswap v4 and 1inch Aqua inside one <i>PoolManager.unlock</i>. Every delta nets to zero or the transaction reverts, so a bad arb costs only gas.",
  foot: ["Tested · local chain", "Flow A, both directions", "Huff executor in progress"],
  glsl: /* glsl */ `
const float S = .12;                                     // half a block
vec3 mover(float t){
  // out to the Aqua side, then back: x and height in the beam's frame
  float go = ease((t - .12) / .22), back = ease((t - .52) / .22);
  float k = go - back;
  float x = mix(-1., 1., k);
  float h = .40 + .55 * (4. * go * (1. - go) + 4. * back * (1. - back));
  return vec3(x, h, 0.);
}
float tilt(float t){ return -.11 * mover(t).x * (1. - .35 * cos(6.28318 * t * 2.)) * .5; }
float bounds(vec3 p){ return sdBox(p - vec3(0., .8, .3), vec3(1.6, .95, .8)); }
vec2 map(vec3 p){
  vec2 res = vec2(p.y, 0.);
  if(bounds(p) > .3) return res;
  // the fulcrum
  res = opU(res, vec2(sdBox(p - vec3(0., .26, 0.), vec3(.10, .26, .26)), 1.));
  // the beam, in its own frame
  vec3 q = p - vec3(0., .56, 0.);
  q.xy = rot(tilt(uT)) * q.xy;
  res = opU(res, vec2(sdBox(q, vec3(1.32, .04, .3)), 1.));
  // the two sides of the unlock: a gold stack on the v4 side, a plaster stack on the Aqua side
  for(int j = 0; j < 2; j++) for(int i = 0; i < 2; i++){
    vec2 o = vec2(float(i) - .5, float(j) - .5) * 2. * S;
    res = opU(res, vec2(cube(q, vec3(-1. + o.x, .16, o.y), S), 2.));
    res = opU(res, vec2(cube(q, vec3(1. + o.x, .16, o.y), S), 1.));
    if(i + j < 2) res = opU(res, vec2(cube(q, vec3(1. + o.x, .40, o.y), S), 1.));
  }
  res = opU(res, vec2(cube(q, mover(uT) + vec3(0., .24, 0.), S), 2.));
  // the spread: a small block that leaves the beam once it is level, kept by the executor
  float leave = ease((uT - .76) / .10), gone = ease((uT - .93) / .06);
  vec3 pc = vec3(0., arc(.66, .16, .45, leave) - .2 * gone, mix(0., .72, leave));
  res = opU(res, vec2(cube(p, pc, .06 * step(.755, uT)), 2.));
  res = opU(res, vec2(sdBox(p - vec3(0., .05, .72), vec3(.16, .05, .16)), 1.));
  return res;
}
void cam(float t, out vec3 ro, out vec3 ta, out float zoom){
  float a = 6.28318 * t;
  ro = vec3(-.6 + .15 * sin(a), 1.75, 4.4);
  ta = vec3(-1.12, .62, 0.);
  zoom = 3.3;
}`,
});
