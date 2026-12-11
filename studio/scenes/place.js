// Pin HTML labels to points in the 3D room. Mirrors lens() in klein.js exactly, so a label
// computed here lands on the pixel the shader draws that point at. Static cameras only.
export function project([rx, ry, rz], [tx, ty, tz], zoom, [px, py, pz], w, h) {
  const norm = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const f = norm([tx - rx, ty - ry, tz - rz]), r = norm(cross(f, [0, 1, 0])), u = cross(r, f);
  const d = [px - rx, py - ry, pz - rz], z = dot(d, f);
  const ux = (zoom * dot(d, r)) / z, uy = (zoom * dot(d, u)) / z;
  return { x: (ux * h + w) / 2, y: h - (uy * h + h) / 2 };
}
export const v3 = (a) => `vec3(${a.map((x) => x.toFixed(3)).join(", ")})`;
