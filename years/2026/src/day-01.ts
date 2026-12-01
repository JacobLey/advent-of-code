import type { Part } from '@aoc/cli/solution';

const parse = (input: string): number[] =>
    input
        .split(/\n/v)
        .map(val => Math.trunc(Number(val)))
        .filter(val => !Number.isNaN(val));

const idByPopularity = (input: number[]): number[] => {
    const countById = new Map<number, number>();
    for (const number of input) {
        const count = countById.get(number) ?? 0;
        countById.set(number, count + 1);
    }
    return countById
        .entries()
        .toArray()
        .toSorted((a, b) => b[1] - a[1])
        .map(val => val[0]);
};

export const part1: Part = (input: string) => {
    const numbers = parse(input);
    const ids = idByPopularity(numbers);
    const mostCommon = ids.slice(0, 3);

    let product = 1;
    for (const factor of mostCommon) {
        product *= factor;
    }
    return product;
};

export const part2: Part = (input: string) => {
    const numbers = parse(input);
    const ids = idByPopularity(numbers);
    const mostCommon = ids.slice(-3);

    let product = 1;
    for (const factor of mostCommon) {
        product *= factor;
    }
    return product;
};
