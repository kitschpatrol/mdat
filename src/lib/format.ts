import type Prettier from 'prettier'
import path from 'node:path'
import { log } from './log'

let cachedPrettier: typeof Prettier | undefined
// eslint-disable-next-line unicorn/no-null -- Null caches "no config found", distinct from an uncached undefined.
const configCache = new Map<string, null | Prettier.Options>()

/**
 * Format a markdown string with Prettier, using config discovered from the file
 * path. Requires `prettier` to be installed as a peer dependency.
 */
export async function formatWithPrettier(content: string, filePath?: string): Promise<string> {
	if (cachedPrettier === undefined) {
		try {
			cachedPrettier = await import('prettier')
		} catch {
			// Defensive: prettier is always available as a dev dependency
			throw new Error(
				'The --format flag requires `prettier` to be installed. Run: pnpm add -D prettier',
			)
		}
	}

	const configKey =
		filePath === undefined || filePath === '' ? process.cwd() : path.dirname(filePath)
	let config = configCache.get(configKey)
	if (config === undefined && !configCache.has(configKey)) {
		config = await cachedPrettier.resolveConfig(filePath ?? process.cwd())
		configCache.set(configKey, config)

		if (config) {
			log.debug(`Resolved Prettier config for "${configKey}"`)
		}
	}

	return cachedPrettier.format(content, {
		...config,
		filepath: filePath,
		parser: 'markdown',
	})
}

/**
 * Clear the cached Prettier config. Call between tests when config resolution
 * needs to be re-exercised.
 */
export function resetPrettierConfigCache() {
	configCache.clear()
}
