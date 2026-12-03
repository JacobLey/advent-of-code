import type { Part } from '@aoc/cli/solution';

const getGrid = (
    input: string
): {
    grid: boolean[][];
    height: number;
    width: number;
} => {
    // [y][x] === true when #
    const grid: boolean[][] = [];
    for (const row of input.trim().split('\n')) {
        const rowData = Array.from(row, col => col === '#');
        grid.push(rowData);
    }
    const height = grid.length;
    const width = grid[0]!.length;

    return {
        grid,
        height,
        width,
    };
};

const isTreeAt = ({ grid, x, y }: { grid: boolean[][]; x: number; y: number }): boolean => {
    const row = grid[y] ?? [];
    return row[x] ?? false;
};

export const part1: Part = (input: string) => {
    const { grid, height, width } = getGrid(input);

    let squares = 0;

    for (const [y, row] of grid.entries()) {
        for (const [x, isTree] of row.entries()) {
            // Top left corner
            if (!isTree) {
                continue;
            }
            for (let length = 1; length + y < height && length + x < width; ++length) {
                if (
                    isTreeAt({ grid, y, x: x + length }) &&
                    isTreeAt({ grid, x, y: y + length }) &&
                    isTreeAt({ grid, x: x + length, y: y + length })
                ) {
                    ++squares;
                }
            }
        }
    }
    return squares;
};

export const part2: Part = (input: string) => {
    const { grid, height, width } = getGrid(input);

    let squares = 0;

    for (const [y, row] of grid.entries()) {
        for (const [x, isTree] of row.entries()) {
            // Top left corner _OR_ "top" corner when rotated
            if (!isTree) {
                continue;
            }
            // Dropping the width check. Will result in more "false" checks, but necessary to catch rotations.
            for (let length = 1; length + y < height; ++length) {
                for (let rotation = 0; rotation < width; ++rotation) {
                    if (
                        // Top right
                        isTreeAt({ grid, x: x + length, y: y + rotation }) &&
                        // Bottom left
                        isTreeAt({ grid, x: x - rotation, y: y + length }) &&
                        // Bottom right
                        isTreeAt({ grid, x: x + length - rotation, y: y + length + rotation })
                    ) {
                        ++squares;
                    }
                }
            }
        }
    }
    return squares;
};
