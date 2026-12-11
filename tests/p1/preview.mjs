import { preview } from 'astro';
import { execFile } from 'node:child_process';
import { cp, mkdir, mkdtemp, rm, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const run = promisify(execFile);
const root = fileURLToPath(new URL('../../', import.meta.url));
const modules = join(root, 'node_modules');

export const contactKey = 'local-test-only';

export default async function startPreviews() {
  const directory = await mkdtemp(join(tmpdir(), 'portfolio-p1-'));
  const fixture = join(directory, 'site');
  const servers = [];

  async function close() {
    try {
      await Promise.all(servers.map(server => server.stop()));
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  }

  try {
    // Astro builds use root-local .astro files even with a separate output directory.
    await mkdir(fixture);
    for (const name of ['src', 'public', 'astro.config.mjs', 'package.json', 'tailwind.config.mjs', 'tsconfig.json']) {
      await cp(join(root, name), join(fixture, name), { recursive: true });
    }
    await symlink(modules, join(fixture, 'node_modules'), 'junction');

    for (const [variable, key] of [['P1_CONFIGURED', contactKey], ['P1_UNCONFIGURED', '']]) {
      const outDir = join(directory, variable);
      const cacheDir = join(directory, `${variable}-cache`);
      const build = `import { build } from 'astro';
        const [outDir, cacheDir] = process.argv.slice(1);
        await build({ outDir, cacheDir, vite: { cacheDir, resolve: { preserveSymlinks: true } } });`;
      await run(process.execPath, ['--input-type=module', '--eval', build, outDir, cacheDir], {
        cwd: fixture,
        env: { ...process.env, PUBLIC_WEB3FORMS_KEY: key, ASTRO_TELEMETRY_DISABLED: '1' },
      });
      const server = await preview({
        root: fixture,
        outDir,
        server: { host: '127.0.0.1', port: 0 },
        logLevel: 'warn',
      });
      servers.push(server);
      process.env[variable] = `http://127.0.0.1:${server.server.address().port}`;
    }
  } catch (error) {
    await close();
    throw error;
  }

  return close;
}
