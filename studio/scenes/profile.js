// PROFILE. A turntable: six plaster stacks in a ring, one per interest, around one gold block,
// the aim. It turns once per loop.
import { kleinPlate } from "./klein.js";

const INTERESTS = [
  ["Blockchain", "rules in public, nobody taken on trust"],
  ["Artificial intelligence", "agents that do real work, with guardrails"],
  ["Creative technology", "real-time 3D and generative visuals"],
  ["Fashion", "silhouettes, denim, how things are made"],
  ["Digital culture", "where the internet, money and style meet"],
  ["Hackathons", "a team, a weekend, a deadline"],
];

const GLSL = /* glsl */ `
const float B = .16;
float bounds(vec3 p){ return sdBox(p - vec3(0., .7, 0.), vec3(1.25, .9, 1.25)); }
vec2 map(vec3 p){
  vec2 res = vec2(p.y, 0.);
  if(bounds(p) > .3) return res;
  res = opU(res, vec2(sdCyl(p - vec3(0., .07, 0.), 1.12, .07), 1.));
  vec3 q = p - vec3(0., .14, 0.);
  q.xz = rot(6.28318 * uT) * q.xz;
  // the aim, at the centre
  res = opU(res, vec2(sdRBox(q - vec3(0., B * 1.5, 0.), vec3(B * 1.5), .012), 2.));
  // six interests, each a stack of its own height
  for(int i = 0; i < 6; i++){
    float a = float(i) * 1.0472;
    vec2 c = vec2(cos(a), sin(a)) * .78;
    float n = 2. + mod(float(i) * 5., 4.);
    vec3 r = q - vec3(c.x, n * B * .5, c.y);
    r.xz = rot(-a) * r.xz;
    res = opU(res, vec2(sdRBox(r, vec3(B, n * B * .5, B), .01), 1.));
  }
  return res;
}
void cam(float t, out vec3 ro, out vec3 ta, out float zoom){ ro = vec3(-.3, 2.3, 4.6); ta = vec3(-1.05, .35, 0.); zoom = 2.9; }`;

export default {
  w: 1200, h: 600, frames: 120, fps: 20,
  html: `
  <div class="k">
    <div class="k-top"><span>Profile</span><span>Chennai, India</span><span class="r">Onchain systems and AI agents</span></div>
    <h2 class="lot-name s">Aim</h2>
    <p class="lot-sub s">Ethereum systems where autonomous agents can act, and can’t cheat. I go after projects where an agent handles real money, because then the rules have to live in the code, not in a promise.</p>
    <div class="p-list">${INTERESTS.map(([n, d]) => `<span><b>${n}</b>${d}</span>`).join("")}</div>
    <div class="k-foot"><span>Web3 developer</span><span>Creative director</span><span>Chennai</span></div>
  </div>`,
  setup: ({ canvas, w, h, dpr }) => kleinPlate({ canvas, w, h, dpr, glsl: GLSL, step: 0.6, block: 0.16 }),
};
