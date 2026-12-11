// LOT 03, TrustLine. The paying agent's balance (gold) is sealed under the enclave; nothing of it is
// shown to anyone. One bit comes out: a single block, SETTLE, which slides to the other agent.
import { lot } from "./lot.js";

export default lot({
  no: "03", event: "ETHOnline 2026", stack: "Chainlink CRE · Privy · Bazantic · x402",
  name: "TrustLine",
  sub: "Agent-to-agent payments with a private solvency check: the payer’s balance is never shown, only yes or no comes out. Designed for a Chainlink CRE enclave; a Privy wallet pays.",
  foot: ["CRE simulated", "1 Sepolia payment verified", "DealRegistry mocked"],
  labels: ``,
  glsl: /* glsl */ `
const float S = .12;
const vec3 A = vec3(-1.0, 0., 0.), B = vec3(1.15, 0., 0.);
float hoodY(float t){ return mix(1.25, 0., ease((t - .08) / .2) - ease((t - .80) / .14)); }
float bounds(vec3 p){ return sdBox(p - vec3(0., .9, 0.), vec3(1.6, 1.0, .6)); }
vec2 map(vec3 p){
  vec2 res = vec2(p.y, 0.);
  if(bounds(p) > .3) return res;
  // two plinths: the paying agent and the paid one
  res = opU(res, vec2(sdBox(p - A - vec3(0., .1, 0.), vec3(.5, .1, .5)), 1.));
  res = opU(res, vec2(sdBox(p - B - vec3(0., .1, 0.), vec3(.42, .1, .42)), 1.));
  // B's wallet: plaster, waiting to be paid
  for(int j = 0; j < 2; j++) for(int i = 0; i < 2; i++) res = opU(res, vec2(cube(p, B + vec3((float(i) - .5) * 2. * S + .1, .2 + S, (float(j) - .5) * 2. * S), S), 1.));
  // the balance: three blocks on A
  for(int k = 0; k < 3; k++) for(int j = 0; j < 3; j++) for(int i = 0; i < 3; i++)
    res = opU(res, vec2(cube(p, A + vec3((float(i) - 1.) * 2. * S, .2 + S + float(k) * 2. * S, (float(j) - 1.) * 2. * S), S), 2.));
  // the enclave: a plaster hood, open underneath, that seals the balance while it is read
  vec3 h = p - A - vec3(0., .2 + .4 + hoodY(uT), 0.);
  float hood = max(sdRBox(h, vec3(.43, .42, .43), .01), -sdBox(h + vec3(0., .05, 0.), vec3(.395, .42, .395)));
  res = opU(res, vec2(hood, 1.));
  // one bit out: SETTLE slides from the enclave to B, then is spent
  float k = ease((uT - .36) / .24);
  float y = .2 + .1 + .35 * 4. * k * (1. - k) - .3 * ease((uT - .86) / .08);
  vec3 c = vec3(mix(A.x + .48, B.x - .22, k), y + .02, 0.);
  res = opU(res, vec2(cube(p, c, .1 * step(.35, uT)), 2.));
  return res;
}
void cam(float t, out vec3 ro, out vec3 ta, out float zoom){
  float a = 6.28318 * t;
  ro = vec3(-.45 + .15 * sin(a), 1.75, 4.1);
  ta = vec3(-1.0, .5, 0.);
  zoom = 3.3;
}`,
});
