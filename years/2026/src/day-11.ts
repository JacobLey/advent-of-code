import type { Part } from '@aoc/cli/solution';

interface Condition {
    kind: '<' | '>';
    val: number;
}

interface Instruction {
    kind: '+' | '-';
    val: number;
    condition: Condition | null;
}

const parse = (input: string): Instruction[] =>
    input
        .trim()
        .split('\n')
        .map(row => {
            const instruction = row.slice('acc = '.length).split(' if ', 2);
            const mutator = instruction[0]!;
            const conditional = instruction[1];

            let condition: Condition | null = null;
            if (typeof conditional === 'string') {
                if (conditional.includes(' > ')) {
                    condition = {
                        kind: '>',
                        val: Number(conditional.slice('acc > '.length)),
                    };
                } else {
                    condition = {
                        kind: '<',
                        val: Number(conditional.slice('acc < '.length)),
                    };
                }
            }

            if (mutator.includes(' - ')) {
                return {
                    kind: '-',
                    val: Number(mutator.slice(0, mutator.indexOf(' - '))),
                    condition,
                };
            }
            return {
                kind: '+',
                val: Number(mutator.slice('acc + '.length)),
                condition,
            };
        });

export const part1: Part = (input: string) => {
    const instructions = parse(input);

    let acc = 2026;
    for (const instruction of instructions) {
        const { condition } = instruction;
        if (
            (condition?.kind === '>' && acc <= condition.val) ||
            (condition?.kind === '<' && acc >= condition.val)
        ) {
            continue;
        }
        if (instruction.kind === '+') {
            acc += instruction.val;
        } else {
            acc = instruction.val - acc;
        }
    }
    return acc;
};

interface Range {
    min: number;
    max: number;
    count: number;
}

const mergeRanges = (ranges: Range[]): Range[] => {
    const mergedRanges: Range[] = [];

    const sortedRanges: Range[] = ranges.toSorted(
        // In descending order (so `pop` returns lowest)
        (a, b) => b.min - a.min
    );

    while (sortedRanges.length > 0) {
        const range = sortedRanges.pop()!;
        const nextRange = sortedRanges.pop();

        if (!nextRange) {
            mergedRanges.push(range);
        } else if (range.max < nextRange.min) {
            mergedRanges.push(range);
            sortedRanges.push(nextRange);
        } else if (range.min < nextRange.min) {
            mergedRanges.push({
                min: range.min,
                max: nextRange.min - 1,
                count: range.count,
            });
            sortedRanges.push(
                {
                    min: nextRange.min,
                    max: range.max,
                    count: range.count,
                },
                nextRange
            );
        } else if (range.max < nextRange.max) {
            mergedRanges.push({
                min: range.min,
                max: range.max,
                count: range.count + nextRange.count,
            });
            sortedRanges.push({
                min: range.max + 1,
                max: nextRange.max,
                count: nextRange.count,
            });
        } else if (range.max === nextRange.max) {
            mergedRanges.push({
                min: range.min,
                max: nextRange.max,
                count: range.count + nextRange.count,
            });
        } else {
            // Range.max > nextRange.max
            mergedRanges.push({
                min: nextRange.min,
                max: nextRange.max,
                count: range.count + nextRange.count,
            });
            sortedRanges.push({
                min: nextRange.max + 1,
                max: range.max,
                count: range.count,
            });
        }
    }

    return mergedRanges;
};

export const part2: Part = (input: string) => {
    const instructions = parse(input);

    let ranges: Range[] = [
        { min: Number.NEGATIVE_INFINITY, max: Number.POSITIVE_INFINITY, count: 1 },
    ];
    for (const instruction of instructions) {
        const { condition } = instruction;
        const applyInstructionWithoutCondition = (range: Range): Range => {
            if (instruction.kind === '+') {
                return {
                    min: range.min + instruction.val,
                    max: range.max + instruction.val,
                    count: range.count,
                };
            }
            return {
                min: instruction.val - range.max,
                max: instruction.val - range.min,
                count: range.count,
            };
        };
        ranges = ranges.flatMap((range): Range[] => {
            if (!condition) {
                return [applyInstructionWithoutCondition(range)];
            }

            if (condition.kind === '>') {
                if (range.min > condition.val) {
                    return [applyInstructionWithoutCondition(range)];
                }
                if (range.max <= condition.val) {
                    return [range];
                }
                return [
                    {
                        min: range.min,
                        max: condition.val,
                        count: range.count,
                    },
                    applyInstructionWithoutCondition({
                        min: condition.val + 1,
                        max: range.max,
                        count: range.count,
                    }),
                ];
            }
            // Condition.kind === '<'
            if (range.max < condition.val) {
                return [applyInstructionWithoutCondition(range)];
            }
            if (range.min >= condition.val) {
                return [range];
            }
            return [
                applyInstructionWithoutCondition({
                    min: range.min,
                    max: condition.val - 1,
                    count: range.count,
                }),
                {
                    min: condition.val,
                    max: range.max,
                    count: range.count,
                },
            ];
        });
        ranges = mergeRanges(ranges);
    }
    return ranges.find(range => range.min >= 2026 && range.max <= 2026)!.count;
};
