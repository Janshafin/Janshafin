// LOT 06, Blue Carbon MRV. A field of mangrove plots grows between the planting baseline and the
// monitoring window (the NDVI change). When the plot scores as eligible, one credit is minted:
// a gold block rises out of the registry plinth.
import { lot } from "./lot.js";

export default lot({
  no: "06", event: "Mangrove restoration MRV", stack: "React · FastAPI · Sentinel-2 · Web3.py · Sepolia",
  name: "Blue Carbon MRV",
  sub: "Field photo and GPS in, Sentinel-2 NDVI change and a score out. Eligible plots (score ≥ 75, no flags) are credited by a contract on Sepolia.",
  foot: ["Contract on Sepolia", "NDVI mock mode by default", "Live Sentinel-2 mode built"],
  glsl: /* glsl */ `
const float U = .2;
const vec2 C = vec2(-.35, 0.);
float grow(vec2 id, float t){
  float lag = hash12(id + 5.) * .18 + (id.x + 4.) / 8. * .12;
  return ease((t - .08 - lag) / .2) * (1. - ease((t - .88 - hash12(id) * .05) / .07));
}
float bounds(vec3 p){ return sdBox(p - vec3(.2, .5, 0.), vec3(1.6, .7, .7)); }
vec2 map(vec3 p){
  vec2 res = vec2(p.y, 0.);
  if(bounds(p) > .3) return res;
  vec2 l = p.xz - C, id0 = floor(l / U);
  for(int j = -1; j <= 1; j++) for(int i = -1; i <= 1; i++){
    vec2 id = clamp(id0 + vec2(i, j), vec2(-5., -3.), vec2(4., 2.));
    vec2 q = l - (id + .5) * U;
    float h = U * (.5 + (1. + 2. * hash12(id + 9.)) * grow(id, uT));
    res = opU(res, vec2(sdRBox(vec3(q.x, p.y - h * .5, q.y), vec3(U * .43, h * .5, U * .43), .01), 1.));
  }
  // the registry plinth, and the credit it mints
  res = opU(res, vec2(sdBox(p - vec3(1.45, .15, 0.), vec3(.2, .15, .2)), 1.));
  float k = ease((uT - .5) / .1) - ease((uT - .86) / .08);
  res = opU(res, vec2(cube(p, vec3(1.45, .3 + .12 * (2. * k - 1.), 0.), .12), 2.));
  return res;
}
void cam(float t, out vec3 ro, out vec3 ta, out float zoom){
  float a = 6.28318 * t;
  ro = vec3(-.5 + .15 * sin(a), 2.1, 4.3);
  ta = vec3(-1.0, .45, 0.);
  zoom = 3.1;
}`,
});
