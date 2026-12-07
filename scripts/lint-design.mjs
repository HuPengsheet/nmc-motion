#!/usr/bin/env node
/**
 * Repository design & architecture gate:
 * 1. Strictly 4-color token discipline (zero hardcoded #hex / rgb() / rgba() in src/templates & src/lib)
 * 2. Zero CSS `transform:` strings (must use independent translate / scale / rotate)
 * 3. Every template folder has manifest.ts, schema.ts, timeline.ts and is registered in src/registry.ts
 * 4. Overlay safe zones have zero intersection with FACE_EXCLUSION / SUBTITLE_EXCLUSION
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const errors = [];

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (/\.(ts|tsx)$/.test(entry.name)) out.push(full);
  }
  return out;
}

const files = [
  ...walk(path.join(ROOT, 'src/templates')),
  ...walk(path.join(ROOT, 'src/lib')),
];

const colorRe = /#[0-9a-fA-F]{3,8}\b|\brgba?\(/;
const transformRe = /\btransform\s*:/;

for (const file of files) {
  const rel = path.relative(ROOT, file);
  const lines = fs.readFileSync(file, 'utf8').split('\n');
  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (trimmed.startsWith('//') || trimmed.startsWith('*')) return;
    if (colorRe.test(line)) {
      errors.push(`${rel}:${idx + 1} hardcoded color found (use COLORS / alpha() from src/theme.ts)`);
    }
    if (transformRe.test(line)) {
      errors.push(`${rel}:${idx + 1} CSS transform string found (use translate / scale / rotate)`);
    }
  });
}

// Verify every template directory has required files and is registered
const registrySrc = fs.readFileSync(path.join(ROOT, 'src/registry.ts'), 'utf8');
const templateDirs = fs
  .readdirSync(path.join(ROOT, 'src/templates'), { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort();

for (const dir of templateDirs) {
  for (const req of ['manifest.ts', 'schema.ts', 'timeline.ts']) {
    const p = path.join(ROOT, 'src/templates', dir, req);
    if (!fs.existsSync(p)) {
      errors.push(`src/templates/${dir} missing required ${req}`);
    }
  }
  if (!registrySrc.includes(`./templates/${dir}/manifest`)) {
    errors.push(`src/templates/${dir} is not registered in src/registry.ts`);
  }
}

// Verify safe-zone math directly from src/lib/safeZones.ts
const szSrc = fs.readFileSync(path.join(ROOT, 'src/lib/safeZones.ts'), 'utf8');
const parseRect = (name) => {
  const m = szSrc.match(new RegExp(`${name}[^\\{]*\\{\\s*x:\\s*(\\d+),\\s*y:\\s*(\\d+),\\s*width:\\s*(\\d+),\\s*height:\\s*(\\d+)`));
  if (!m) {
    errors.push(`Could not parse ${name} rect in src/lib/safeZones.ts`);
    return null;
  }
  return { x: +m[1], y: +m[2], width: +m[3], height: +m[4] };
};
const intersects = (a, b) =>
  Math.max(a.x, b.x) < Math.min(a.x + a.width, b.x + b.width) &&
  Math.max(a.y, b.y) < Math.min(a.y + a.height, b.y + b.height);

const face = parseRect('FACE_EXCLUSION');
const subtitle = parseRect('SUBTITLE_EXCLUSION');
for (const zoneName of ['left_rail', 'right_rail', 'top_corner', 'lower_third']) {
  const rect = parseRect(zoneName);
  if (rect && face && intersects(rect, face)) {
    errors.push(`SAFE_ZONES.${zoneName} intersects FACE_EXCLUSION`);
  }
  if (rect && subtitle && intersects(rect, subtitle)) {
    errors.push(`SAFE_ZONES.${zoneName} intersects SUBTITLE_EXCLUSION`);
  }
}

if (errors.length > 0) {
  console.error('Design lint FAILED:');
  for (const err of errors) console.error('  -', err);
  process.exit(1);
}

console.log(`Design lint PASSED (${templateDirs.length} templates, ${files.length} source files, 4 overlay safe zones verified).`);
