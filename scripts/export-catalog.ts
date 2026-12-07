import { mkdirSync, writeFileSync } from 'node:fs';
import { TEMPLATE_REGISTRY } from '../src/registry';

const manifests = TEMPLATE_REGISTRY.map(({ manifest }) => manifest);
mkdirSync('out', { recursive: true });
writeFileSync('out/catalog.json', JSON.stringify(manifests, null, 2) + '\n');
console.log(`Exported ${manifests.length} manifests to out/catalog.json`);
