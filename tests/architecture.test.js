import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// Layers that must not depend on the interface. A file may only import from the layers listed for its own.
const ALLOWED = {
  utils: ['utils'],
  data: ['data'],
  state: ['state', 'data', 'utils'],
  services: ['services', 'state', 'data', 'utils'],
};
const SRC = resolve('src');
const files = readdirSync(SRC, { recursive: true })
  .map(String)
  .filter(f => f.endsWith('.js'));

describe('architecture', () => {
  for (const [layer, allowed] of Object.entries(ALLOWED))
    it(`${layer} only imports from ${allowed.join(', ')}`, () => {
      const own = files.filter(f => f.split(/[\\/]/)[0] === layer);
      expect(own.length).toBeGreaterThan(0);
      for (const file of own) {
        const imports = [...readFileSync(join(SRC, file), 'utf8').matchAll(/from '(\.[^']+)'/g)];
        for (const [, path] of imports) {
          const target = relative(SRC, resolve(SRC, dirname(file), path)).split(/[\\/]/)[0];
          expect(allowed, `${file} imports ${path}`).toContain(target);
        }
      }
    });

  it('declares an explicit type on every button in src and index.html', () => {
    const targets = ['index.html', ...files.map(f => join('src', f))];
    const missing = [];
    for (const file of targets) {
      const text = readFileSync(resolve(file), 'utf8');
      for (const m of text.matchAll(/<button\b([^>]*)>/g)) {
        if (!/\btype\s*=\s*["'](button|submit)["']/.test(m[1])) {
          missing.push(`${file}: ${m[0]}`);
        }
      }
    }
    expect(missing).toEqual([]);
  });

  it('does not load third-party Google Fonts in index.html', () => {
    const html = readFileSync(resolve('index.html'), 'utf8');
    expect(html).not.toMatch(/fonts\.googleapis\.com|fonts\.gstatic\.com/);
  });
});
