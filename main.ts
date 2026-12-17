import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const idir = process.env.MAKEFUN_INPUT_DIR || '/input';
const odir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = readdirSync(idir).find((f) => f.endsWith('.in'));
// latin1 keeps a 1:1 byte<->char mapping: all three patterns are ASCII-only,
// so match positions are identical and non-ASCII bytes pass through untouched.
let text = readFileSync(join(idir, name)).toString('latin1');
// Skip a pass entirely when its trigger substring cannot appear; the
// sequential order (keys, then emails, then cards) is preserved.
if (text.includes('sk_') || text.includes('pk_') || text.includes('mfk_'))
  text = text.replace(/(sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g, '[KEY]');
if (text.includes('@'))
  text = text.replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[EMAIL]');
if (/\d{4}/.test(text))
  text = text.replace(/\b(?:\d{4}[- ]?){3}\d{4}\b/g, '[CARD]');
mkdirSync(odir, { recursive: true });
writeFileSync(join(odir, name.slice(0, -3) + '.out'), Buffer.from(text, 'latin1'));
