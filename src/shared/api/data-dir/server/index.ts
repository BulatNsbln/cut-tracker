import { mkdir, readdir, readFile, rename, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import path from 'node:path';

/**
 * Where the data lives. Code and data stay apart: the repository never holds personal files.
 * `DATA_DIR` wins; otherwise an iCloud Drive folder on macOS.
 */
export function dataDir(): string {
	const fromEnv = process.env.DATA_DIR?.trim();
	if (fromEnv) return path.resolve(fromEnv.replace(/^~(?=$|\/)/, homedir()));
	return path.join(homedir(), 'Library', 'Mobile Documents', 'com~apple~CloudDocs', 'Cut Tracker');
}

/** A path inside the data folder, shortened with `~` for display. */
export function displayPath(...parts: string[]): string {
	const full = path.join(dataDir(), ...parts);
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

/** Writes through a temporary file, so iCloud never syncs a half-written file. */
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
