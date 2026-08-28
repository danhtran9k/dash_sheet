import fs from 'node:fs';
import path from 'node:path';

const inputPath = path.resolve('data/kc_snapshot.js');
const outputPath = path.resolve('src/data/fallbackSnapshot.ts');

const content = fs.readFileSync(inputPath, 'utf8');
const jsonText = content.replace(/^[\s\S]*?window\.KC_SNAPSHOT\s*=\s*/, '').replace(/;\s*$/, '');
const tsContent = `import { SheetSnapshot } from '../types/medicine';\n\nexport const FALLBACK_SNAPSHOT: SheetSnapshot = ${jsonText};\n`;

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, tsContent);
console.log('Created src/data/fallbackSnapshot.ts successfully, size:', fs.statSync(outputPath).size);
