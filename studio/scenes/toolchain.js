// TOOLCHAIN. Three towers, one layer per tool, extruded from the floor in order; the top layer is gold.
// Every tool listed is in the code or manifests of at least one featured build.
import { kleinPlate } from "./klein.js";
import { v3 } from "./place.js";

const FAMILIES = [
  ["Contracts and chains", ["Solidity", "Huff", "Foundry", "Hardhat", "Uniswap v4", "1inch Aqua · SwapVM", "Chainlink CRE", "viem", "Web3.py", "Ethereum testnets"]],
  ["Agents and payments", ["Claude", "MCP", "x402", "Privy", "KeeperHub", "json-rules-engine", "PayPal Orders v2 · Payouts"]],
  ["Apps, data and tests", ["TypeScript", "Node.js", "React", "Vite", "Next.js", "Python", "FastAPI", "Sentinel-2 imagery", "Vitest", "GitHub Actions"]],
];
const W = 1200, H = 640, TX = [-0.9, 0.2, 1.3], TZ = [0.8, 0.0, -0.8];
const RO = [-2.6, 2.3, 5.4], TA = [-0.9, 1.0, -0.3], ZOOM = 2.9;

const GLSL = /* glsl */ `
const float B = .2;
const vec3 TX = vec3(${TX.map((x) => x.toFixed(2)).join(", ")}), TZ = vec3(${TZ.map((x) => x.toFixed(2)).join(", ")});
float bounds(vec3 p){ return sdBox(p - vec3(.2, 1.1, 0.), vec3(1.5, 1.3, 1.3)); }
vec2 map(vec3 p){
  vec2 res = vec2(p.y, 0.);
  if(bounds(p) > .3) return res;
  for(int i = 0; i < 3; i++){
    float n = i == 1 ? ${FAMILIES[1][1].length}. : 10.;
    float x = TX[i];
    float z = TZ[i];
    // the tower extrudes from the floor one layer (one tool) at a time, gold first, then sinks back
    float up = 0.;
    for(int k = 0; k < 10; k++) if(float(k) < n) up += ease((uT - .04 - float(k) * .055 - float(i) * .02) / .045);
    float lift = (up - n) * B - ease((uT - .88) / .1) * (n * B + .1);
    for(int k = 0; k < 10; k++){
      if(float(k) >= n) break;
      float y = (float(k) + .5) * B + lift;
      float m = float(k) == n - 1. ? 2. : 1.;
      res = opU(res, vec2(sdRBox(p - vec3(x, y, z), vec3(B, B * .5, B), .008), m));
    }
  }
  return res;
}
void cam(float t, out vec3 ro, out vec3 ta, out float zoom){ ro = ${v3(RO)}; ta = ${v3(TA)}; zoom = ${ZOOM.toFixed(3)}; }`;

const lists = FAMILIES.map(([fam, tools], i) =>
  `<div class="t-col" style="left:${44 + i * 150}px;top:300px"><b>${String(i + 1).padStart(2, "0")} ${fam}</b>${tools.map((t) => `<span>${t}</span>`).join("")}</div>`).join("");

export default {
  w: W, h: H, frames: 90, fps: 20,
  html: `
  <div class="k">
    <div class="k-top"><span>Toolchain</span><span>Skills</span><span class="r">Each tool is in the code of at least one build above</span></div>
    <h2 class="lot-name s">Toolchain</h2>
    <p class="lot-sub s">One layer per tool, in three stacks. Everything here ships in a repository on this profile, not on a wish list.</p>
    ${lists}
  </div>`,
  setup: ({ canvas, w, h, dpr }) => kleinPlate({ canvas, w, h, dpr, glsl: GLSL, step: 0.6, block: 0.2, grid: [0, 0] }),
};
