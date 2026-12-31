import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

const ASSET_EXT = /\.(png|jpe?g|gif|webp|svg|ico|mp3|wav|ogg|woff2?|ttf|otf|glb|gltf|obj|fbx|hdr)\b/i;
const files = [...walk('src'), 'index.html'];
const isPolicyTest = (f: string) => f.endsWith('assets-policy.test.ts');

test('no asset files in src', () => {
  expect(files.filter((f) => ASSET_EXT.test(f))).toEqual([]);
});
test('no asset references or external URLs in source', () => {
  const bad: string[] = [];
  for (const f of files.filter((f) => !isPolicyTest(f) && !/\.(test)\./.test(f))) {
    const text = readFileSync(f, 'utf8');
    if (ASSET_EXT.test(text)) bad.push(`${f}: asset reference`);
    for (const m of text.matchAll(/https?:\/\/[^\s'"`)]+/g)) {
      if (!m[0].startsWith('https://instantiate.com.au')) bad.push(`${f}: ${m[0]}`);
    }
  }
  expect(bad).toEqual([]);
});
