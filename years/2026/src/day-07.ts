import type { Part } from '@aoc/cli/solution';

export const part1: Part = (input: string) => {
    type Instruction =
        | {
              kind: 'exact';
              coordinates: { x: number; y: number };
          }
        | {
              kind: 'middle';
              relativeTo: [string, string];
          }
        | {
              kind: 'relative';
              offset: { x: number; y: number };
              relativeTo: string;
          };

    const instructions = new Map<string, Instruction>(
        input
            .trim()
            .split('\n')
            .map(instruction => {
                const [topic, dependencies] = instruction.split(' is ', 2) as [string, string];

                const exactPrefix = 'at ';
                if (dependencies.startsWith(exactPrefix)) {
                    const [x, y] = dependencies.slice(exactPrefix.length).split(',') as [
                        string,
                        string,
                    ];
                    return [topic, { kind: 'exact', coordinates: { x: Number(x), y: Number(y) } }];
                }
                const betweenPrefix = 'between ';
                if (dependencies.startsWith(betweenPrefix)) {
                    const [first, second] = dependencies
                        .slice(betweenPrefix.length)
                        .split(' and ') as [string, string];
                    return [topic, { kind: 'middle', relativeTo: [first, second] }];
                }
                const [offset, relativeTo] = dependencies.split(' from ') as [string, string];
                const [x, y] = offset.split(',') as [string, string];
                return [
                    topic,
                    { relativeTo, kind: 'relative', offset: { x: Number(x), y: Number(y) } },
                ];
            })
    );

    const cachedLocations = new Map<string, { x: number; y: number }>();

    const getLocation = (target: string): { x: number; y: number } =>
        cachedLocations.getOrInsertComputed(target, () => {
            const instruction = instructions.get(target)!;
            if (instruction.kind === 'exact') {
                return instruction.coordinates;
            }
            if (instruction.kind === 'relative') {
                const original = getLocation(instruction.relativeTo);
                return {
                    x: original.x + instruction.offset.x,
                    y: original.y + instruction.offset.y,
                };
            }
            const first = getLocation(instruction.relativeTo[0]);
            const second = getLocation(instruction.relativeTo[1]);
            return {
                x: (first.x + second.x) / 2,
                y: (first.y + second.y) / 2,
            };
        });
    const shovelLocation = getLocation('SHOVEL');
    return `${shovelLocation.x},${shovelLocation.y}`;
};

const makeMatrixUpperTriangle = (rawMatrix: number[][]): number[][] => {
    const matrix = rawMatrix.map(row => [...row]);

    const totalCols = matrix[0]!.length;
    const totalRows = matrix.length;

    for (
        let pivotRowIndex = 0, variableToSolveCol = 0;
        variableToSolveCol < totalCols - 1 && pivotRowIndex < totalRows;
        ++variableToSolveCol
    ) {
        let maxValInCol = 0;
        // Find the largest absolute value in col, and swap rows
        for (let rowJ = pivotRowIndex; rowJ < totalRows; ++rowJ) {
            const valInSpot = Math.abs(matrix[rowJ]![variableToSolveCol]!);
            // eslint-disable-next-line unicorn/prefer-continue -- shut up
            if (valInSpot > maxValInCol) {
                maxValInCol = valInSpot;
                if (pivotRowIndex !== rowJ) {
                    const temp = matrix[rowJ]!;
                    matrix[rowJ] = matrix[pivotRowIndex]!;
                    matrix[pivotRowIndex] = temp;
                }
            }
        }
        const pivotRow = matrix[pivotRowIndex]!;
        const comp = pivotRow[variableToSolveCol]!;
        if (comp === 0) {
            continue;
        }
        for (let rowJ = pivotRowIndex + 1; rowJ < totalRows; ++rowJ) {
            // Zero out each row
            const mutateRow = matrix[rowJ]!;
            const num = mutateRow[variableToSolveCol]!;
            if (num === 0) {
                continue;
            }
            const ratio = num / comp;
            for (let colK = variableToSolveCol; colK < totalCols; ++colK) {
                // By subtracting Rk - Ri
                const oldVal = mutateRow[colK]!;
                mutateRow[colK] = oldVal - ratio * pivotRow[colK]!;
            }
        }
        ++pivotRowIndex;
    }

    return matrix;
};

export const part2: Part = (input: string) => {
    type Instruction =
        | {
              kind: 'between';
              relativeTo: [string, string, string];
          }
        | {
              kind: 'exact';
              subject: string;
              coordinates: { x: number; y: number };
          }
        | {
              kind: 'relative';
              offset: { x: number; y: number };
              relativeTo: [string, string];
          };

    // Store all instructions for how to compute an ID relative to other IDS
    // Same instruction stored under all relevant ids
    const instructionsBySubject = new Map<string, Instruction[]>();
    const appendInstruction = (subject: string, instruction: Instruction): void => {
        const instuctions = instructionsBySubject.getOrInsertComputed(subject, () => []);
        instuctions.push(instruction);
    };

    for (const rawInstruction of input.trim().split('\n')) {
        const [subject, dependencies] = rawInstruction.split(' is ', 2) as [string, string];

        const exactPrefix = 'at ';
        const betweenPrefix = 'between ';
        if (dependencies.startsWith(exactPrefix)) {
            const [x, y] = dependencies.slice(exactPrefix.length).split(',') as [string, string];
            appendInstruction(subject, {
                subject,
                kind: 'exact',
                coordinates: { x: Number(x), y: Number(y) },
            });
        } else if (dependencies.startsWith(betweenPrefix)) {
            const [first, second] = dependencies.slice(betweenPrefix.length).split(' and ') as [
                string,
                string,
            ];
            const instruction: Instruction = {
                kind: 'between',
                relativeTo: [first, subject, second],
            };
            appendInstruction(subject, instruction);
            appendInstruction(first, instruction);
            appendInstruction(second, instruction);
        } else {
            const [offset, relativeTo] = dependencies.split(' from ') as [string, string];
            const [x, y] = offset.split(',') as [string, string];
            const xNum = Number(x);
            const yNum = Number(y);
            const instruction: Instruction = {
                kind: 'relative',
                offset: { x: xNum, y: yNum },
                relativeTo: [relativeTo, subject],
            };
            appendInstruction(subject, instruction);
            appendInstruction(relativeTo, instruction);
        }
    }

    // Trim down the instructions just to ones that _might_ be relevant to us
    const dependencyChain = new Set<string>();
    const dependencyInstructions = new Set<Instruction>();

    const addToChain = (val: string): void => {
        if (dependencyChain.has(val)) {
            return;
        }
        dependencyChain.add(val);
        for (const instruction of instructionsBySubject.get(val)!) {
            dependencyInstructions.add(instruction);
            if (instruction.kind !== 'exact') {
                for (const relative of instruction.relativeTo) {
                    addToChain(relative);
                }
            }
        }
    };
    addToChain('X');

    // Put 'X' as the last variable
    const indexToUnknown = dependencyChain.keys().toArray().toReversed();
    const unknownToIndex = new Map<string, number>(
        indexToUnknown.map((unknown, index) => [unknown, index])
    );

    // Two parallel systems of equations, solving all points for X coord, then for Y coord
    const systemOfEquationsX: number[][] = [];
    const systemOfEquationsY: number[][] = [];

    // A column for each unknown + constants
    const widthOfMatrix = dependencyChain.size + 1;
    for (const instruction of dependencyInstructions) {
        const equationX = Array.from({ length: widthOfMatrix }, () => 0);
        const equationY = [...equationX];
        if (instruction.kind === 'exact') {
            // X = C
            equationX[unknownToIndex.get(instruction.subject)!] = 1;
            equationX[dependencyChain.size] = instruction.coordinates.x;

            equationY[unknownToIndex.get(instruction.subject)!] = 1;
            equationY[dependencyChain.size] = instruction.coordinates.y;
        } else if (instruction.kind === 'relative') {
            // X + C = Y
            // ->
            // Y - X = C
            equationX[unknownToIndex.get(instruction.relativeTo[1])!] = 1;
            equationX[unknownToIndex.get(instruction.relativeTo[0])!] = -1;
            equationX[dependencyChain.size] = instruction.offset.x;

            equationY[unknownToIndex.get(instruction.relativeTo[1])!] = 1;
            equationY[unknownToIndex.get(instruction.relativeTo[0])!] = -1;
            equationY[dependencyChain.size] = instruction.offset.y;
        } else {
            // Y - X = Z - Y
            // ->
            // X - 2Y + Z = 0
            equationX[unknownToIndex.get(instruction.relativeTo[0])!] = 1;
            equationX[unknownToIndex.get(instruction.relativeTo[1])!] = -2;
            equationX[unknownToIndex.get(instruction.relativeTo[2])!] = 1;

            equationY[unknownToIndex.get(instruction.relativeTo[0])!] = 1;
            equationY[unknownToIndex.get(instruction.relativeTo[1])!] = -2;
            equationY[unknownToIndex.get(instruction.relativeTo[2])!] = 1;
        }
        systemOfEquationsX.push(equationX);
        systemOfEquationsY.push(equationY);
    }

    const upperX = makeMatrixUpperTriangle(systemOfEquationsX);
    const upperY = makeMatrixUpperTriangle(systemOfEquationsY);

    let solutionRow = dependencyInstructions.size - 1;
    while (upperX[solutionRow]![dependencyChain.size - 1] === 0) {
        --solutionRow;
    }

    const xVar = upperX[solutionRow]![dependencyChain.size - 1]!;
    const xConst = upperX[solutionRow]![dependencyChain.size]!;

    const yVar = upperY[solutionRow]![dependencyChain.size - 1]!;
    const yConst = upperY[solutionRow]![dependencyChain.size]!;

    const x = xConst / xVar;
    const y = yConst / yVar;

    return `${x},${y}`;
};
