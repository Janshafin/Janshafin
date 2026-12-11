// LOT 04, Custodian. Intents travel toward one gate: the Policy Agent, fail-closed. Plaster intents
// pass and become gold on the far side (executed through KeeperHub, with a receipt). Ink intents
// stop at the gate and go down. Four of the six are ink: the four malicious intents of demo:blocked.
import { lot } from "./lot.js";

export default lot({
  no: "04", event: "KeeperHub Agent Economy Hackathon · DoraHacks 2026", stack: "TypeScript · json-rules-engine · KeeperHub",
  name: "Custodian",
  sub: "A five-agent treasury swarm. Language models propose intents; a fail-closed rules engine decides; only approved intents reach KeeperHub for execution.",
  foot: ["Mock mode · end to end", "4 / 4 malicious intents blocked", "Live tx not yet recorded"],
  glsl: /* glsl */ `
const float S = .11;
float bounds(vec3 p){ return sdBox(p - vec3(0., .6, 0.), vec3(2.4, .75, .7)); }
vec2 map(vec3 p){
  // the floor, with a pit in front of the gate where rejected intents fall
  vec2 res = vec2(max(p.y, -sdBox(p - vec3(-.42, 0., 0.), vec3(.2, .6, .26))), 0.);
  if(bounds(p) > .3) return res;
  // the gate
  res = opU(res, vec2(sdBox(p - vec3(0., .55, .42), vec3(.12, .55, .12)), 1.));
  res = opU(res, vec2(sdBox(p - vec3(0., .55, -.42), vec3(.12, .55, .12)), 1.));
  res = opU(res, vec2(sdBox(p - vec3(0., 1.18, 0.), vec3(.12, .08, .54)), 1.));
  // six intents in a loop; 0 and 3 are approved
  for(int i = 0; i < 6; i++){
    float s = fract(uT + float(i) / 6.);
    bool ok = i == 0 || i == 3;
    float x = mix(-2.2, 2.2, s);
    float y = S + (ease(s / .05) - 1.) * .3 - ease((s - .95) / .05) * .3;
    float m = 3.;
    if(ok) m = 1. + ease((s - .53) / .05);
    else { float sg = .41; x = min(x, -.42); y -= ease((s - sg) / .10) * .8; }
    res = opU(res, vec2(cube(p, vec3(x, y, 0.), S), m));
  }
  return res;
}
void cam(float t, out vec3 ro, out vec3 ta, out float zoom){
  float a = 6.28318 * t;
  ro = vec3(-3.3 + .15 * sin(a), 1.9, 3.3);
  ta = vec3(-.9, .45, -1.1);
  zoom = 3.0;
}`,
});
