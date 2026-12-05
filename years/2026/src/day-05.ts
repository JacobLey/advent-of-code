import type { Part } from '@aoc/cli/solution';

const makeMutator = (command: string): ((x: number) => number) => {
    if (command === 'bksp') {
        return x => Math.floor(x / 10);
    }
    if (command === 'oct') {
        return x => Math.trunc(Number(x.toString(8)));
    }
    if (command.startsWith('*')) {
        const mult = Number(command[1]);
        return x => x * mult;
    }
    if (command.startsWith('/')) {
        const div = Number(command[1]);
        return x => Math.floor(x / div);
    }
    const match = /^(?<before>\d)->(?<after>\d)$/v.exec(command);
    if (match?.groups) {
        const { before, after } = match.groups;
        return x => Number(x.toString(10).replaceAll(before!, () => after!));
    }
    const val = Number(command);
    return x => x * 10 + val;
};

export const part1: Part = (input: string) => {
    const mutators = input
        .split(' ')
        .map(command => command.slice(1, -1))
        .map(command => makeMutator(command));

    const possibleOutputs = new Set([0]);

    for (const mutator1 of mutators) {
        const with1 = mutator1(0);
        possibleOutputs.add(with1);
        for (const mutator2 of mutators) {
            const with2 = mutator2(with1);
            possibleOutputs.add(with2);
            for (const mutator3 of mutators) {
                const with3 = mutator3(with2);
                possibleOutputs.add(with3);
            }
        }
    }

    let sum = 0;
    for (const possibleOutput of possibleOutputs) {
        sum += possibleOutput;
    }
    return sum;
};

export const part2: Part = (input: string) => {
    const mutators = input
        .split(' ')
        .map(command => command.slice(1, -1))
        .map(command => makeMutator(command));

    const possibleOutputs = new Set([0]);

    const applyMutations = (x: number): void => {
        for (const mutator of mutators) {
            const next = mutator(x);
            if (possibleOutputs.has(next) || next >= 10_000) {
                continue;
            }
            possibleOutputs.add(next);
            applyMutations(next);
        }
    };
    applyMutations(0);

    let sum = 0;
    for (const possibleOutput of possibleOutputs) {
        sum += possibleOutput;
    }
    return sum;
};
