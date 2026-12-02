import { knipConfig } from '@kitschpatrol/knip-config'

export default knipConfig({
	ignore: ['test/assets/*'],
	ignoreDependencies: [
		'tslib', // Remove once eslint-mdx declares tslib, which its compiled worker imports.
	],
})
