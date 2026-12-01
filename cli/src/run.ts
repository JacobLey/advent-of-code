import type { Part } from './solution.ts';
import { readFile } from 'node:fs/promises';
import Path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import {
    display,
    inputDir,
    isPresent,
    parseDay,
    parseYear,
    solutionFile,
    UsageError,
} from './paths.ts';
import { NOT_DONE } from './solution.ts';

export const runUsage = `aoc run --year <year> --day <day> [--part <1|2>] [--input <name>]

Runs a day's solution and prints each part's answer.

  --year   The event, e.g. 2026
  --day    The day, 1-25
  --part   Run only this part (default: both)
  --input  Which file in years/<year>/inputs/<day>/ to read, without ".txt" (default: input)`;

const PARTS = ['1', '2'] as const;
type PartNumber = (typeof PARTS)[number];

const isPartNumber = (raw: string): raw is PartNumber => PARTS.includes(raw as PartNumber);

const loadParts = async (file: string): Promise<Record<PartNumber, Part>> => {
    if (!(await isPresent(file))) {
        throw new UsageError(`No solution at ${display(file)}. Create it with \`aoc new\`.`);
    }
    const { part1, part2 } = (await import(pathToFileURL(file).href)) as Partial<
        Record<string, unknown>
    >;
    if (typeof part1 !== 'function' || typeof part2 !== 'function') {
        throw new UsageError(`${display(file)} must export functions \`part1\` and \`part2\``);
    }
    return { 1: part1 as Part, 2: part2 as Part };
};

/**
 * `aoc run`: answers a day's parts for one of its input files.
 *
 * @param args - The arguments after `run`
 * @returns The lines to print
 * @rejects {UsageError} When the arguments, solution file or input file are wrong
 */
export const run = async (args: readonly string[]): Promise<string[]> => {
    const { values } = parseArgs({
        args: [...args],
        options: {
            day: { type: 'string' },
            input: { default: 'input', type: 'string' },
            part: { type: 'string' },
            year: { type: 'string' },
        },
        strict: true,
    });
    const year = parseYear(values.year);
    const day = parseDay(values.day);
    const { part } = values;
    if (part !== undefined && !isPartNumber(part)) {
        throw new UsageError(`--part must be 1 or 2, got "${part}"`);
    }

    const solution = await loadParts(solutionFile(year, day));
    const inputFile = Path.join(inputDir(year, day), `${values.input}.txt`);
    if (!(await isPresent(inputFile))) {
        throw new UsageError(`No input file at ${display(inputFile)}`);
    }
    const input = await readFile(inputFile, 'utf8');

    const partNumbers = part === undefined ? PARTS : [part];
    const answers = await Promise.all(
        partNumbers.map(async partNumber => {
            const answer = await solution[partNumber](input);
            return `Part ${partNumber}: ${answer === NOT_DONE ? 'NOT DONE YET' : String(answer)}`;
        })
    );
    return [`${year} day ${Number(day)} (${display(inputFile)})`, ...answers];
};
