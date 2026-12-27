/* Runs Vitest from the real path of the project. On Windows, a terminal opened in "c:\" instead of "C:\"
   makes Vitest load twice and fail with "failed to find the runner". */
import { spawnSync } from 'node:child_process';
import { realpathSync } from 'node:fs';

const cwd = realpathSync.native('.');
const args = ['node_modules/vitest/vitest.mjs', ...process.argv.slice(2)];
process.exit(spawnSync(process.execPath, args, { cwd, stdio: 'inherit' }).status ?? 1);
