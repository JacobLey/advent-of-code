import { mkdir, writeFile } from 'node:fs/promises';
import Path from 'node:path';
import { parseArgs } from 'node:util';
import {
    DAYS_PER_YEAR,
    display,
    inputDir,
    isPresent,
    parseDay,
    parseYear,
    solutionFile,
    UsageError,
    yearDir,
} from './paths.ts';

export const newUsage = `aoc new --year <year> [--day <day>]

Creates a day's solution file, returning NOT_DONE for both parts, and its folder for input files. Creates the
year's package first if it doesn't exist yet (then run \`pnpm install\`).

  --year  The event, e.g. 2026
  --day   The day, 1-25 (default: every day from 1 to ${DAYS_PER_YEAR} that doesn't exist yet)`;

const dayTemplate = `import type { Part } from '@aoc/cli/solution';
import { NOT_DONE } from '@aoc/cli/solution';

export const part1: Part = () => NOT_DONE;

export const part2: Part = () => NOT_DONE;
`;

const toJson = (value: unknown): string => `${JSON.stringify(value, null, 2)}\n`;

const yearFiles = (year: string): Record<string, string> => ({
    'eslint.config.js': `import configGenerator from '@leyman/eslint-config';
import packageJson from './package.json' with { type: 'json' };

export default [
    ...(await configGenerator({ configUrl: import.meta.url, node: true, packageJson })),
    {
        rules: {
            // Puzzles are full of one-off numbers: naming each adds nothing
            '@typescript-eslint/no-magic-numbers': 'off',
        },
    },
];
`,
    'package.json': toJson({
        name: `@aoc/${year}`,
        private: true,
        type: 'module',
        engines: { node: '>=24.15.0' },
        dependencies: { '@aoc/cli': 'workspace:*', '@aoc/lib': 'workspace:*' },
        devDependencies: { '@leyman/eslint-config': '^0.6.0' },
    }),
    // For ESLint's type-aware rules, which find the package's own tsconfig. `pnpm typecheck` uses the root one.
    'tsconfig.json': toJson({ extends: '../../tsconfig.base.json', include: ['src'] }),
});

/**
 * Writes a file that must not exist yet, so nothing hand-written is ever overwritten.
 *
 * @param file - Absolute path
 * @param content - The file's contents
 * @returns The line to print
 */
const create = async (file: string, content: string): Promise<string> => {
    await mkdir(Path.dirname(file), { recursive: true });
    await writeFile(file, content, { flag: 'wx' });
    return `Created ${display(file)}`;
};

const daysToCreate = async (year: string, rawDay: string | undefined): Promise<string[]> => {
    if (rawDay !== undefined) {
        const day = parseDay(rawDay);
        if (await isPresent(solutionFile(year, day))) {
            throw new UsageError(`${display(solutionFile(year, day))} already exists`);
        }
        return [day];
    }
    const days = await Promise.all(
        Array.from({ length: DAYS_PER_YEAR }, async (_, i) => {
            const day = parseDay(String(i + 1));
            return { day, isPresent: await isPresent(solutionFile(year, day)) };
        })
    );
    return days.filter(day => !day.isPresent).map(({ day }) => day);
};

/**
 * `aoc new`: creates solution files and input folders, and the year's package when it is new.
 *
 * @param args - The arguments after `new`
 * @returns The lines to print
 * @rejects {UsageError} When the arguments are wrong or the day already exists
 */
export const newDay = async (args: readonly string[]): Promise<string[]> => {
    const { values } = parseArgs({
        args: [...args],
        options: {
            day: { type: 'string' },
            year: { type: 'string' },
        },
        strict: true,
    });
    const year = parseYear(values.year);
    const days = await daysToCreate(year, values.day);

    const lines: string[] = [];
    const isNewYear = !(await isPresent(yearDir(year)));
    if (isNewYear) {
        const files = Object.entries(yearFiles(year));
        for (const [name, content] of files) {
            const file = Path.join(yearDir(year), name);
            lines.push(await create(file, content));
        }
    }
    for (const day of days) {
        lines.push(await create(solutionFile(year, day), dayTemplate));
        await mkdir(inputDir(year, day), { recursive: true });
    }
    if (isNewYear) {
        lines.push(`Run \`pnpm install\` to link @aoc/${year} into the workspace.`);
    }
    return lines;
};
