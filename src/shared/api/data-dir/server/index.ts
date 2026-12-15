import { mkdir, readdir, readFile, rename, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import path from 'node:path';

/** Default data folder, relative to where the app is started (the project root). Git ignores it. */
export const DEFAULT_DATA_DIR = 'data';

/**
 * Where the data lives: `./data` in the project, or `DATA_DIR` when set.
 * The folder is ignored by git, so personal files never reach the repository.
 */
export function dataDir(): string {
	const fromEnv = process.env.DATA_DIR?.trim();
	const dir = fromEnv ? fromEnv.replace(/^~(?=$|\/)/, homedir()) : DEFAULT_DATA_DIR;
	return path.resolve(dir);
}

/** A path inside the data folder for display: relative to the project, or shortened with `~`. */
export function displayPath(...parts: string[]): string {
	const full = path.join(dataDir(), ...parts);
	const cwd = process.cwd();
	if (full === cwd || full.startsWith(cwd + path.sep)) return `.${full.slice(cwd.length)}`;
	const home = homedir();
	return full.startsWith(home) ? `~${full.slice(home.length)}` : full;
}

export function dataPath(...parts: string[]): string {
	return path.join(dataDir(), ...parts);
}

function isMissing(error: unknown): boolean {
	return (error as NodeJS.ErrnoException | null)?.code === 'ENOENT';
}

export async function readText(file: string): Promise<string | null> {
	try {
		return await readFile(file, 'utf8');
	} catch (error) {
		if (isMissing(error)) return null;
		throw error;
	}
}

export async function readJson(file: string): Promise<unknown> {
	const text = await readText(file);
	if (text === null) return null;
	return JSON.parse(text) as unknown;
}

export async function listFiles(dir: string, extension: string): Promise<string[]> {
	try {
		const names = await readdir(dir);
		return names.filter((name) => name.endsWith(extension) && !name.startsWith('.')).sort();
	} catch (error) {
		if (isMissing(error)) return [];
		throw error;
	}
}

/** Writes through a temporary file, so a reader never sees a half-written file. */
export async function writeAtomic(file: string, content: string): Promise<void> {
	await mkdir(path.dirname(file), { recursive: true });
	const tmp = path.join(path.dirname(file), `.${path.basename(file)}.${process.pid}.tmp`);
	await writeFile(tmp, content, 'utf8');
	await rename(tmp, file);
}

/** Reads every `*.json` file in a folder; broken files are skipped and reported. */
export async function readJsonFolder(
	dir: string
): Promise<{ items: { file: string; data: unknown }[]; broken: string[] }> {
	const items: { file: string; data: unknown }[] = [];
	const broken: string[] = [];
	for (const name of await listFiles(dir, '.json')) {
		try {
			items.push({ file: name, data: JSON.parse(await readFile(path.join(dir, name), 'utf8')) });
		} catch {
			broken.push(name);
		}
	}
	return { items, broken };
}
