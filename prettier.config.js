// Managed by lore: improve it here and `lore push`. A local edit is kept on
// `lore pull`, merged with whatever lore changed.
import { existsSync } from 'node:fs';

/** @param {string} path */
const here = (path) => new URL(path, import.meta.url);
/** @param {string} name */
const installed = (name) =>
    existsSync(here(`./node_modules/${name}/package.json`));

// Each plugin joins when the project has it installed. Tailwind stays last:
// it has to run after the others.
const plugins = [
    'prettier-plugin-svelte',
    'prettier-plugin-astro',
    '@ianvs/prettier-plugin-sort-imports',
    'prettier-plugin-tailwindcss'
].filter(installed);

/** @type {import("prettier").Config} */
const config = {
    printWidth: 80,
    proseWrap: 'always',
    singleQuote: true,
    tabWidth: 4,
    trailingComma: 'none',
    useTabs: false,
    plugins,
    overrides: [
        ...(installed('prettier-plugin-svelte')
            ? [{ files: '*.svelte', options: { parser: 'svelte' } }]
            : []),
        ...(installed('prettier-plugin-astro')
            ? [{ files: '*.astro', options: { parser: 'astro' } }]
            : [])
    ]
};

if (installed('@ianvs/prettier-plugin-sort-imports')) {
    Object.assign(config, {
        importOrder: [
            '^./\\$(.*)$',
            '',
            '<BUILTIN_MODULES>',
            '',
            '<THIRD_PARTY_MODULES>',
            '',
            '^[#$]lib/components/(.*)$',
            '',
            '^[#$]lib/(.*)$',
            '',
            '^./(.*)$'
        ]
    });
}

// SvelteKit's Tailwind stylesheet, when there is one
if (existsSync(here('./src/routes/layout.css'))) {
    Object.assign(config, { tailwindStylesheet: './src/routes/layout.css' });
}

export default config;
