// LOT 05, ADGENT. Sponsored offers pass through an AI shopping agent as plaster blocks. Only the one
// that becomes a settled PayPal sale turns gold: that is the only one the merchant pays for.
import { lot } from "./lot.js";

export default lot({
  no: "05", event: "PayPal AI Hackathon 2026", stack: "MCP · Claude · PayPal REST · AG Grid",
  name: "ADGENT",
  sub: "PayPal ads for AI shopping agents, served over MCP. Offers rank relevance first, and the merchant pays only when a sale settles on PayPal.",
  foot: ["Deployed demo", "PayPal simulator without sandbox keys", "MIT"],
  glsl: /* glsl */ `
const float S = .16;
float bounds(vec3 p){ return sdBox(p - vec3(0., .5, 0.), vec3(2.4, .7, .5)); }
vec2 map(vec3 p){
  vec2 res = vec2(p.y, 0.);
  if(bounds(p) > .3) return res;
  res = opU(res, vec2(sdBox(p - vec3(0., .1, 0.), vec3(2.2, .1, .26)), 1.));    // the agent's feed
  for(int i = 0; i < 7; i++){
    float s = fract(uT + float(i) / 7.);
    float x = mix(-2.05, 2.05, s);
    float y = .2 + S + (ease(s / .05) - 1.) * .4 - ease((s - .95) / .05) * .4;   // rise out of the feed, sink back in
    float m = 1.;
    if(i == 0){
      // the sale: lifts as it is approved on PayPal, settles, and is gold from then on
      float k = (s - .46) / .14;
      y += .32 * sin(3.14159 * clamp(k, 0., 1.));
      m = 1. + ease((s - .52) / .04);
    }
    res = opU(res, vec2(cube(p, vec3(x, y, 0.), S), m));
  }
  return res;
}
void cam(float t, out vec3 ro, out vec3 ta, out float zoom){
  float a = 6.28318 * t;
  ro = vec3(-.4 + .15 * sin(a), 1.7, 4.3);
  ta = vec3(-1.05, .42, 0.);
  zoom = 3.0;
}`,
});
