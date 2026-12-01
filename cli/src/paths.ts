import { access } from 'node:fs/promises';
import Path from 'node:path';

/**
 * A problem with how `aoc` was called or with the files it expects. The CLI prints only its message.
 */
export class UsageError extends Error {
    public override readonly name = 'UsageError';
}

/**
 * The repository root, found from this file's location so `aoc` works from any directory.
 */
export const rootDir = Path.resolve(import.meta.dirname, '../..');

/**
 * The days `aoc new` creates for a whole year: Advent of Code has had 12 puzzles a year since 2025. A later day
 * can still be created with `--day`.
 */
export const DAYS_PER_YEAR = 12;

const MAX_DAY = 25;

/**
 * Parses `--year`.
 *
 * @param raw - The flag's value
 * @returns The year, four digits
 * @throws {UsageError} When it is missing or not four digits
 */
export const parseYear = (raw: string | undefined): string => {
    if (raw === undefined) {
        throw new UsageError('Missing --year, e.g. --year 2026');
    }
    if (!/^\d{4}$/v.test(raw)) {
        throw new UsageError(`--year must be four digits, got "${raw}"`);
    }
    return raw;
};

/**
 * Parses `--day`.
 *
 * @param raw - The flag's value
 * @returns The day zero-padded to two digits, the form every file name uses
 * @throws {UsageError} When it is missing or not a day of the event
 */
export const parseDay = (raw: string | undefined): string => {
    if (raw === undefined) {
        throw new UsageError('Missing --day, e.g. --day 1');
    }
    const day = Number(raw);
    if (!/^\d+$/v.test(raw) || day < 1 || day > MAX_DAY) {
        throw new UsageError(`--day must be a number from 1 to ${MAX_DAY}, got "${raw}"`);
    }
    return String(day).padStart(2, '0');
};

/**
 * Where a year's package lives.
 *
 * @param year - Four digits
 * @returns The year's package folder
 */
export const yearDir = (year: string): string => Path.join(rootDir, 'years', year);

/**
 * Where a day's solution lives.
 *
 * @param year - Four digits
 * @param day - Two digits
 * @returns The file exporting the day's `part1` and `part2`
 */
export const solutionFile = (year: string, day: string): string =>
    Path.join(yearDir(year), 'src', `day-${day}.ts`);

/**
 * Where a day's input files live: \`aoc run --input <name>\` reads \`<name>.txt\` from it.
 *
 * @param year - Four digits
 * @param day - Two digits
 * @returns The folder holding the day's input files (git-ignored)
 */
export const inputDir = (year: string, day: string): string =>
    Path.join(yearDir(year), 'inputs', day);

/**
 * Shortens a path for printing.
 *
 * @param path - Absolute path
 * @returns The path relative to the repository root, as printed to the user
 */
export const display = (path: string): string => Path.relative(rootDir, path);

/**
 * Checks for a file or folder.
 *
 * @param path - Absolute path
 * @returns Whether anything exists at the path
 */
export const isPresent = async (path: string): Promise<boolean> => {
    try {
        await access(path);
        return true;
    } catch {
        return false;
    }
};
