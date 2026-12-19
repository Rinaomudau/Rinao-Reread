const fs = require("fs");
const path = require("path");

const file = path.join("src", "components", "BookCover.tsx");
if (!fs.existsSync(file)) {
  console.error("Could not find " + file + ". Run this from inside the rinao-library folder.");
  process.exit(1);
}

let s = fs.readFileSync(file, "utf8");
if (s.includes("Math.imul(i + 1")) {
  console.log("Already fixed. Nothing to do.");
  process.exit(0);
}

function rep(from, to) {
  if (s.split(from).length !== 2) {
    console.error("Could not apply the fix, this text was not found exactly once:\n" + from.slice(0, 80));
    process.exit(1);
  }
  s = s.replace(from, () => to);
}

rep(
`/** Deterministic pseudo-random number in [0, 1) */
function rnd(seed: number, i: number): number {
  const x = Math.sin(seed * 0.001 + i * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}`,
`/** Deterministic pseudo-random number in [0, 1). Integer maths only. */
function rnd(seed: number, i: number): number {
  let h = (seed ^ Math.imul(i + 1, 0x9e3779b1)) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/** Round to 2 decimals so trig results are identical on server and client */
const r2 = (n: number): number => Math.round(n * 100) / 100;`
);

rep(
  "x1={100 + Math.cos(a) * 104} y1={165 + Math.sin(a) * 104} x2={100 + Math.cos(a) * 130} y2={165 + Math.sin(a) * 130}",
  "x1={r2(100 + Math.cos(a) * 104)} y1={r2(165 + Math.sin(a) * 104)} x2={r2(100 + Math.cos(a) * 130)} y2={r2(165 + Math.sin(a) * 130)}"
);
rep("const rot = 15 + rnd(seed, 1) * 40;", "const rot = r2(15 + rnd(seed, 1) * 40);");
rep(
  "cx={rnd(seed, i + 10) * 200} cy={rnd(seed, i + 40) * 180} r={0.8 + rnd(seed, i + 70) * 1.6}",
  "cx={r2(rnd(seed, i + 10) * 200)} cy={r2(rnd(seed, i + 40) * 180)} r={r2(0.8 + rnd(seed, i + 70) * 1.6)}"
);
rep("const t = rnd(seed, i + 3) * Math.PI * 2;", "const t = r2(rnd(seed, i + 3) * Math.PI * 2);");
rep(
  "cx={100 + Math.cos(t) * rx} cy={92 + Math.sin(t) * rx * 0.34}",
  "cx={r2(100 + Math.cos(t) * rx)} cy={r2(92 + Math.sin(t) * rx * 0.34)}"
);
rep("const h = 45 + i * 20 + rnd(seed, i) * 14;", "const h = r2(45 + i * 20 + rnd(seed, i) * 14);");
rep(
  "transform={`rotate(${rnd(seed, i + 9) * 60 - 30} 100 90)`}",
  "transform={`rotate(${r2(rnd(seed, i + 9) * 60 - 30)} 100 90)`}"
);

fs.writeFileSync(file, s);
console.log("Fixed! Now restart the server: Ctrl+C, then npm run dev");