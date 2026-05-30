import fs from "fs";
import path from "path";

const targets = [
  "src/components/dashboard/command-center",
  "src/components/header-live-clock.tsx",
];

const reps = [
  ["bg-[#84cc16]", "bg-[var(--ds-electric-green)]"],
  ["text-[#84cc16]", "text-[var(--ds-electric-green)]"],
  ["border-[#84cc16]", "border-[var(--ds-electric-green)]"],
  ["ring-[#84cc16]", "ring-[var(--ds-electric-green)]"],
  ["shadow-[#84cc16]", "shadow-[var(--ds-electric-green)]"],
  ["hover:bg-[#a3e635]", "hover:bg-[var(--ds-electric-green-hover)]"],
  ["text-[#65a30d]", "text-[var(--ds-electric-green)]"],
  ["bg-[#141414]", "bg-[var(--ds-pilo-black)]"],
  ["bg-[#1f1f1f]", "bg-[var(--ds-charcoal-deep)]"],
  ["bg-[#1a1a1a]", "bg-[var(--ds-charcoal-deep)]"],
  ["border-[#2a2a2a]", "border-[var(--ds-charcoal)]"],
  ["border-[#2e2e2e]", "border-[var(--ds-charcoal)]"],
  ["border-[#141414]", "border-[var(--ds-pilo-black)]"],
  ["bg-[#2a2a2a]", "bg-[var(--ds-charcoal)]"],
  ["bg-[#84cc16]/25", "bg-[var(--ds-electric-green-muted)]"],
  ["bg-[#84cc16]/20", "bg-[var(--ds-electric-green-muted)]"],
  ["bg-[#84cc16]/15", "bg-[var(--ds-electric-green-muted)]"],
  ["border-[#84cc16]/40", "border-[var(--ds-electric-green)]/40"],
  ["border-[#84cc16]/50", "border-[var(--ds-electric-green)]/50"],
  ["ring-[#84cc16]/20", "ring-[var(--ds-electric-green)]/20"],
  ["ring-[#84cc16]/30", "ring-[var(--ds-electric-green)]/30"],
  ["shadow-[#84cc16]/20", "shadow-[var(--ds-electric-green)]/20"],
  ["shadow-[#84cc16]/25", "shadow-[var(--ds-electric-green)]/25"],
  ["shadow-[#84cc16]/30", "shadow-[var(--ds-electric-green)]/30"],
  ["bg-[#84cc16]/35", "bg-[var(--ds-electric-green)]/35"],
  ['stroke="#84cc16"', 'stroke="var(--ds-electric-green)"'],
  ['fill: "#84cc16"', 'fill: "var(--ds-electric-green)"'],
  ['"#84cc16"', '"var(--ds-electric-green)"'],
  ['"#65a30d"', '"var(--ds-electric-green)"'],
  ["bg-[#f8f8f6]", "bg-[var(--ds-white)]"],
  ["#4a5530", "var(--ds-charcoal)"],
];

function walk(file) {
  let c = fs.readFileSync(file, "utf8");
  let o = c;
  for (const [a, b] of reps) c = c.split(a).join(b);
  if (c !== o) fs.writeFileSync(file, c);
}

function scan(dir) {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    if (fs.statSync(p).isDirectory()) scan(p);
    else if (/\.(tsx|ts|css)$/.test(name)) walk(p);
  }
}

const root = path.resolve(".");
for (const t of targets) {
  const p = path.join(root, t);
  if (fs.statSync(p).isDirectory()) scan(p);
  else walk(p);
}
console.log("palette applied");
