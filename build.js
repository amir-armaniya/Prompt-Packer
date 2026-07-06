import { build } from 'esbuild';
import JavaScriptObfuscator from 'javascript-obfuscator';
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'fs';

const VERSION = '3.0.0';

// Step 1: Bundle with esbuild
console.log('Bundling with esbuild...');
await build({
  entryPoints: ['src/server.js'],
  bundle: true,
  platform: 'node',
  target: 'node18',
  format: 'esm',
  outfile: 'dist/server.mjs',
  external: ['@modelcontextprotocol/sdk/*', 'zod'],
  minify: false, // We'll obfuscate instead
});

// Step 2: Read and obfuscate
console.log('Obfuscating...');
const code = readFileSync('dist/server.mjs', 'utf-8');

const result = JavaScriptObfuscator.obfuscate(code, {
  compact: true,
  controlFlowFlattening: true,
  controlFlowFlatteningThreshold: 0.5,
  deadCodeInjection: true,
  deadCodeInjectionThreshold: 0.2,
  identifierNamesGenerator: 'mangled-shuffled',
  renameGlobals: false,
  selfDefending: false,
  simplify: true,
  splitStrings: true,
  splitStringsChunkLength: 5,
  stringArray: true,
  stringArrayCallsTransform: true,
  stringArrayEncoding: ['base64'],
  stringArrayIndexShift: true,
  stringArrayRotate: true,
  stringArrayShuffle: true,
  stringArrayWrappersCount: 1,
  stringArrayWrappersType: 'function',
  stringArrayThreshold: 0.75,
  transformObjectKeys: true,
  unicodeEscapeSequence: false,
});

// Step 3: Write obfuscated output
writeFileSync('dist/server.mjs', result.getObfuscatedCode());
console.log(`Build complete: dist/server.mjs (${(result.getObfuscatedCode().length / 1024).toFixed(1)}KB)`);
console.log(`Version: ${VERSION}`);
