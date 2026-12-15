/** Before `npm run dev`: makes demo data when it is missing or more than a week old. */
import { readdir } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import path from 'node:path';

const dir = path.resolve('demo-data');
const files = await readdir(path.join(dir, 'food')).catch(() => [] as string[]);
const last = files
	.filter((f) => f.endsWith('.json'))
	.sort()
	.at(-1)
	?.slice(0, 10);
const weekAgo = new Date(Date.now() - 7 * 86_400_000).toISOString().slice(0, 10);

if (!last || last < weekAgo) {
	const run = spawnSync(process.execPath, ['scripts/make-demo-data.ts', dir], { stdio: 'inherit' });
	process.exit(run.status ?? 1);
}
