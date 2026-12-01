#!/usr/bin/env node
import { newDay, newUsage } from './new.ts';
import { UsageError } from './paths.ts';
import { run, runUsage } from './run.ts';

const usage = `Usage:\n\n${runUsage}\n\n${newUsage}`;

const commands: Partial<Record<string, (args: readonly string[]) => Promise<string[]>>> = {
    new: newDay,
    run,
};

/**
 * Runs the command named by the first argument and prints its output.
 *
 * @param argv - The arguments after `aoc`
 * @rejects {UsageError} When the command is unknown or rejects with one
 */
const main = async ([name, ...args]: readonly string[]): Promise<void> => {
    if (name === undefined || name === 'help' || name === '--help') {
        console.log(usage);
        return;
    }
    const command = commands[name];
    if (command === undefined) {
        throw new UsageError(`Unknown command "${name}"\n\n${usage}`);
    }
    const lines = await command(args);
    for (const line of lines) {
        console.log(line);
    }
};

try {
    // eslint-disable-next-line n/no-top-level-await -- the CLI's entry point, which nothing imports
    await main(process.argv.slice(2));
} catch (error) {
    // `parseArgs` reports unknown, malformed or extra arguments with `ERR_PARSE_ARGS_*` codes.
    if (
        error instanceof UsageError ||
        (error instanceof TypeError &&
            'code' in error &&
            String(error.code).startsWith('ERR_PARSE_ARGS_'))
    ) {
        console.error(error.message);
        process.exitCode = 1;
    } else {
        throw error;
    }
}
