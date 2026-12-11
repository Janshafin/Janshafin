// The banner every lot after BREAKWATER uses: same room, same type, same places for the facts.
// Each scene file supplies only its sculpture (GLSL) and its facts.
import { kleinPlate } from "./klein.js";

// a cube of the world's block size, with the edge radius every plate shares
export const CUBE = /* glsl */ `
float cube(vec3 p, vec3 c, float s){ return sdRBox(p - c, vec3(s), .012); }
float arc(float a, float b, float h, float k){ k = ease(k); return mix(a, b, k) + h * 4. * k * (1. - k); }
`;

export function lot({ no, event, stack, name, sub, foot, glsl, step = 0.6, grid = null, frames = 72, labels = "" }) {
  return {
    w: 1200, h: 480, frames, fps: 20,
    html: `
  <div class="k">
    <div class="k-top"><span>Lot ${no}</span><span>${event}</span><span class="r">${stack}</span></div>
    <h2 class="lot-name s">${name}</h2>
    <p class="lot-sub s">${sub}</p>
    ${labels}
    <div class="k-foot">${foot.map((f) => `<span>${f}</span>`).join("")}</div>
  </div>`,
    setup: ({ canvas, w, h, dpr }) => kleinPlate({ canvas, w, h, dpr, glsl: CUBE + glsl, step, grid }),
  };
}
