import type { Part } from '@aoc/cli/solution';

const parse = (
    input: string
): {
    seed: string[];
    start: number;
    length: number;
} => {
    const lines = input.trim().split('\n');
    const seed = lines[0]!.slice('Seed: '.length).split('');
    const start = Number(lines[1]!.slice('Password start: '.length));
    const length = Number(lines[2]!.slice('Password length: '.length));
    return { seed, start, length };
};

export const part1: Part = (input: string) => {
    const { seed, start, length } = parse(input);

    // eslint-disable-next-line sonarjs/misplaced-loop-counter -- iteration increases seed
    for (let iteration = 1; seed.length < start + length; ++iteration) {
        const substr = seed.slice(iteration - 1, iteration * 2 - 1);
        seed.push(...substr.toReversed());
    }

    return seed.slice(start - 1, start + length - 1).join('');
};

export const part2: Part = (input: string) => {
    const parsed = parse(input);
    const { seed, length } = parsed;
    const start = parsed.start + 100_000_000_000_000;

    // Not _as_ efficient as possible...
    // but basically:
    // 1) Figure out how many "iterations" it would take to populate that character (~sqrt(index))
    // 2) Figure out which index from "iteration + iteration" would have been copied over into that spot
    // 3) Recursively solve... stop condition when we are solving in range inside original seed
    const getCharAt = (index: number): string => {
        const seedChar = seed.at(index);
        if (seedChar !== undefined) {
            return seedChar;
        }

        // Every "Nth iteration" will add N more characters
        // and we need to know how many iterations will run before we "fill out" the seed
        // Sum 0...N -> N*(N+1)/2 -> N^2/2 + N/2 = index - seed + 1 -> N^2 / 2 + N / 2 + (seed - index - 1)
        // quadratic equation:
        const a = 1 / 2;
        const b = 1 / 2;
        const c = seed.length - index - 1;

        const iterations = Math.ceil((-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a));
        const seedLengthAtInterations = seed.length + (iterations * (iterations + 1)) / 2;

        const offset = seedLengthAtInterations - 1 - (index + 1);
        return getCharAt(iterations + offset);
    };

    let answer = '';
    for (let offset = 0; offset < length; ++offset) {
        answer += getCharAt(start + offset - 1);
    }

    return answer;
};
