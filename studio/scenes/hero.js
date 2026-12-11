// COVER: a field of plaster towers, each one stacked from blocks. A confirmation wave crosses
// the field every loop: each tower lifts as the wave reaches it and settles back into place.
// A few blocks are gold leaf. The name is set over the room as type, not as geometry.
import { kleinPlate } from "./klein.js";

const GLSL = /* glsl */ `
const float U = .30;                                    // one block
const vec2 C0 = vec2(4.1, -1.6);                       // the sculpture's centre
const float N = 10.;                                     // half-width, in blocks

float rise(vec2 id){
  // the skyline: low plinths in front, a few tall stacks deeper in
  // terraces that only ever rise toward the middle (so no pits), swept by a long slow swell,
  // and spires that only add height
  float c = 1. - max(abs(id.x + .5), abs(id.y + .5)) / (N + 1.);
  float terr = floor(1. + 7. * c);
  float spire = step(.86, hash12(floor(id / 2.) + 11.)) * floor(4. + 8. * c * hash12(floor(id / 2.) + 3.));
  return max(terr, spire);
}
float gild(vec2 id){
  // the gilding front: crosses the sculpture once per loop; each top block turns gold, then back
  float ph = fract(uT - (id.x * .8 + id.y * .45 + 12.) / 26.);
  float x = ph * 6.;
  return smoothstep(0., .18, x) * (1. - smoothstep(.82, 1., x));   // a crisp band: blocks turn fully gold, then back
}
float bounds(vec3 p){ vec2 pl = p.xz - C0; return sdBox(vec3(pl.x, p.y - 2., pl.y), vec3(N * U + .2, 2.4, N * U + .2)); }
vec2 map(vec3 p){
  vec2 res = vec2(p.y, 0.);
  vec2 pl = p.xz - C0;
  vec2 id0 = floor(pl / U);
  // exact distance: the nearest of the 3x3 neighbouring columns (steps are capped at one cell)
  for(int j = -1; j <= 1; j++) for(int i = -1; i <= 1; i++){
    vec2 id = id0 + vec2(i, j);
    if(max(abs(id.x + .5), abs(id.y + .5)) > N) continue;
    vec2 q = pl - (id + .5) * U;
    float n = rise(id), top = n * U;
    // one solid column per cell; the joints between its blocks are engraved by the shader
    float d = sdRBox(vec3(q.x, p.y - top * .5, q.y), vec3(U * .5, top * .5, U * .5), .008);   // columns touch: no slots for light to leak through
    if(d < res.x){
      float m = 1.;
      if(p.y > top - U) m = n > 7. ? 2. : 1. + gild(id);   // capstones stay gold; the rest gild as the front passes
      res = vec2(d, m);
    }
  }
  return res;
}
void cam(float t, out vec3 ro, out vec3 ta, out float zoom){
  float a = 6.28318 * t;
  ro = vec3(-1.5 + .3 * sin(a), 3.05 + .06 * cos(a), 5.6);
  ta = vec3(2.75, .75, -1.7);
  zoom = 2.05;
}`;

export default {
  w: 1200, h: 660, frames: 80, fps: 20,
  html: `
  <div class="k">
    <div class="k-top"><span>Jan Shafin</span><span>Works 2026</span><span class="r">github.com/Janshafin</span></div>
    <h1 class="k-name">Jan<br>Shafin</h1>
    <p class="k-lede">Ethereum systems where autonomous agents can act, and can’t cheat.</p>
    <div class="k-foot"><span>Web3 developer</span><span>Creative director</span><span>Culture + code</span></div>
  </div>`,
  setup: ({ canvas, w, h, dpr }) => kleinPlate({ canvas, w, h, dpr, glsl: GLSL, step: 0.27 }),
};
