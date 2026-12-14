import type { Part } from '@aoc/cli/solution';
import { enumSchema } from 'juniper';
import { makeValidator } from 'juniper-validator';

class Queue<T> {
    #inbox: T[] = [];
    #outbox: T[] = [];

    public pop(): T | undefined {
        if (this.#outbox.length === 0) {
            this.#outbox = this.#inbox.toReversed();
            this.#inbox = [];
        }
        return this.#outbox.pop();
    }

    public push(val: T): void {
        this.#inbox.push(val);
    }

    public size(): number {
        return this.#inbox.length + this.#outbox.length;
    }
}

type Tiles = '#' | '.' | '@' | 'S';
interface Coords {
    x: number;
    y: number;
}

const tileSchema = enumSchema({ enum: ['#', '.', '@', 'S'] as const });
const tileSchemaChecker: (x: unknown) => asserts x is Tiles = makeValidator(tileSchema).assert;

interface Section {
    start: Coords;
    end: Coords;
    map: ('#' | '.')[][];
}

const parse = (input: string): Section[][] =>
    input
        .trim()
        .split(/\n{2,}/v)
        .map(region => {
            const grid = region.split('\n').map(row =>
                row.split('').map(tile => {
                    tileSchemaChecker(tile);
                    return tile;
                })
            );

            const containsOnlyWalls = new Set<number>();
            for (let i = grid[0]!.length - 2; i > 0; --i) {
                containsOnlyWalls.add(i);
            }
            for (const row of grid) {
                for (let i = 1; i < row.length - 1; ++i) {
                    if (containsOnlyWalls.has(i) && row[i] !== '#') {
                        containsOnlyWalls.delete(i);
                    }
                }
            }
            const leftWalls = [...containsOnlyWalls, 0];

            const partitions: Tiles[][][] = leftWalls.map(() => []);
            for (const row of grid) {
                let rightWall = row.length - 1;
                for (const [partitionNum, wallIndex] of leftWalls.entries()) {
                    const partitionRow = row.slice(wallIndex, rightWall);
                    rightWall = wallIndex;
                    partitionRow.push('#');
                    partitions[partitionNum]!.push(partitionRow);
                }
            }
            partitions.reverse();

            return partitions.map(partition => {
                let start: Coords | null = null;
                let end: Coords | null = null;
                const map: ('#' | '.')[][] = [];
                for (const [y, row] of partition.entries()) {
                    const mapRow: (typeof map)[number] = [];
                    map.push(mapRow);
                    for (const [x, cell] of row.entries()) {
                        if (cell === '@') {
                            start = { x, y };
                            mapRow[x] = '.';
                        } else if (cell === 'S') {
                            end = { x, y };
                            mapRow[x] = '.';
                        } else {
                            mapRow[x] = cell;
                        }
                    }
                }
                if (!start || !end) {
                    throw new Error('THIS SHOULD NEVER HAPPEN');
                }
                return {
                    start,
                    end,
                    map,
                };
            });
        });

const coordsToNodeId = ({ x, y }: Coords): symbol => Symbol.for(`${x}|${y}`);

const computeMinMoves = (section: Section): string => {
    const shortestPathToNode = new Map([[coordsToNodeId(section.start), '']]);
    const queuedNodes = new Queue<{ id: symbol; path: string; x: number; y: number }>();
    queuedNodes.push({
        id: coordsToNodeId(section.start),
        path: '',
        ...section.start,
    });

    while (queuedNodes.size() > 0) {
        const node = queuedNodes.pop()!;

        const up = section.map[node.y - 1]![node.x]!;
        if (up === '.') {
            const upId = coordsToNodeId({ x: node.x, y: node.y - 1 });
            const upPath = `${node.path}U`;
            const existingPath = shortestPathToNode.get(upId) ?? null;
            if (existingPath === null || existingPath.length > upPath.length) {
                shortestPathToNode.set(upId, upPath);
                queuedNodes.push({
                    id: upId,
                    path: upPath,
                    x: node.x,
                    y: node.y - 1,
                });
            }
        }

        const down = section.map[node.y + 1]![node.x]!;
        if (down === '.') {
            const downId = coordsToNodeId({ x: node.x, y: node.y + 1 });
            const downPath = `${node.path}D`;
            const existingPath = shortestPathToNode.get(downId) ?? null;
            if (existingPath === null || existingPath.length > downPath.length) {
                shortestPathToNode.set(downId, downPath);
                queuedNodes.push({
                    id: downId,
                    path: downPath,
                    x: node.x,
                    y: node.y + 1,
                });
            }
        }

        const left = section.map[node.y]![node.x - 1]!;
        if (left === '.') {
            const leftId = coordsToNodeId({ x: node.x - 1, y: node.y });
            const leftPath = `${node.path}L`;
            const existingPath = shortestPathToNode.get(leftId) ?? null;
            if (existingPath === null || existingPath.length > leftPath.length) {
                shortestPathToNode.set(leftId, leftPath);
                queuedNodes.push({
                    id: leftId,
                    path: leftPath,
                    x: node.x - 1,
                    y: node.y,
                });
            }
        }

        const right = section.map[node.y]![node.x + 1]!;
        if (right === '.') {
            const rightId = coordsToNodeId({ x: node.x + 1, y: node.y });
            const rightPath = `${node.path}R`;
            const existingPath = shortestPathToNode.get(rightId) ?? null;
            if (existingPath === null || existingPath.length > rightPath.length) {
                shortestPathToNode.set(rightId, rightPath);
                queuedNodes.push({
                    id: rightId,
                    path: rightPath,
                    x: node.x + 1,
                    y: node.y,
                });
            }
        }
    }
    return shortestPathToNode.get(coordsToNodeId(section.end))!;
};

export const part1: Part = (input: string) => {
    const parsed = parse(input);

    let product = 1;
    for (const region of parsed) {
        let moves = 0;
        for (const section of region) {
            moves += computeMinMoves(section).length;
        }
        product *= moves;
    }
    return product;
};

class MinHeap<T> {
    readonly #getRank: (val: T) => number;
    #currentLowest = 0;
    #currentHighest = 0;
    #size = 0;
    readonly #queues: Queue<T>[] = [];

    public constructor(ranker: (val: T) => number) {
        this.#getRank = ranker;
    }

    public push(val: T): void {
        ++this.#size;
        const rank = this.#getRank(val);
        if (this.#currentLowest > rank) {
            this.#currentLowest = rank;
        }
        while (this.#currentHighest <= rank) {
            this.#queues[this.#currentHighest] = new Queue();
            ++this.#currentHighest;
        }
        this.#queues[rank]!.push(val);
    }

    public pop(): T | undefined {
        for (let i = this.#currentLowest; i <= this.#currentHighest; ++i) {
            const queue = this.#queues[i]!;
            if (queue.size() > 0) {
                --this.#size;
                this.#currentLowest = i;
                return queue.pop();
            }
        }
        return undefined;
    }

    public size(): number {
        return this.#size;
    }
}

const coordsToSharedNodeId = (coords: Coords[]): symbol =>
    Symbol.for(coords.map(coord => `${coord.x}|${coord.y}`).join('_'));

const computeSharedMinMoves = (region: Section[]): string => {
    const shortestPathToNode = new Map([
        [coordsToSharedNodeId(region.map(section => section.start)), ''],
    ]);
    const shortestPathForIndividualNode = region.map(() => new Map<symbol, number>());
    interface Node {
        id: symbol;
        path: string;
        coords: { x: number; y: number }[];
    }
    const bestCaseScenarioDistance = (node: Node): number =>
        node.path.length +
        Math.max(
            ...node.coords.map((coord, i) =>
                shortestPathForIndividualNode[i]!.getOrInsertComputed(
                    coordsToNodeId(coord),
                    () =>
                        computeMinMoves({
                            start: coord,
                            end: region[i]!.end,
                            map: region[i]!.map,
                        }).length
                )
            )
        );
    const queuedNodes = new MinHeap<Node>(bestCaseScenarioDistance);
    queuedNodes.push({
        id: coordsToSharedNodeId(region.map(section => section.start)),
        path: '',
        coords: region.map(section => section.start),
    });
    const endNodeId = coordsToSharedNodeId(region.map(section => section.end));

    while (queuedNodes.size() > 0) {
        const node = queuedNodes.pop()!;
        const existingShortestPathToEnd = shortestPathToNode.get(endNodeId) ?? null;
        if (existingShortestPathToEnd !== null) {
            const bestCaseScenario = bestCaseScenarioDistance(node);
            if (bestCaseScenario >= existingShortestPathToEnd.length) {
                continue;
            }
        }
        const existingShortestPathToNode = shortestPathToNode.get(node.id)!;
        if (existingShortestPathToNode.length < node.path.length) {
            continue;
        }

        const ups = node.coords.map((coord, i) => {
            const up = region[i]!.map[coord.y - 1]![coord.x]!;
            if (up === '#') {
                return {
                    x: coord.x,
                    y: coord.y,
                    didMove: false,
                };
            }
            return {
                x: coord.x,
                y: coord.y - 1,
                didMove: true,
            };
        });
        if (ups.some(up => up.didMove)) {
            const upCoords = ups.map(up => ({ x: up.x, y: up.y }));
            const upId = coordsToSharedNodeId(upCoords);
            const upPath = `${node.path}U`;
            const existingPath = shortestPathToNode.get(upId) ?? null;
            if (existingPath === null || existingPath.length > upPath.length) {
                shortestPathToNode.set(upId, upPath);
                queuedNodes.push({
                    id: upId,
                    path: upPath,
                    coords: upCoords,
                });
            }
        }

        const downs = node.coords.map((coord, i) => {
            const down = region[i]!.map[coord.y + 1]![coord.x]!;
            if (down === '#') {
                return {
                    x: coord.x,
                    y: coord.y,
                    didMove: false,
                };
            }
            return {
                x: coord.x,
                y: coord.y + 1,
                didMove: true,
            };
        });
        if (downs.some(down => down.didMove)) {
            const downCoords = downs.map(up => ({ x: up.x, y: up.y }));
            const downId = coordsToSharedNodeId(downCoords);
            const downPath = `${node.path}D`;
            const existingPath = shortestPathToNode.get(downId) ?? null;
            if (existingPath === null || existingPath.length > downPath.length) {
                shortestPathToNode.set(downId, downPath);
                queuedNodes.push({
                    id: downId,
                    path: downPath,
                    coords: downCoords,
                });
            }
        }

        const lefts = node.coords.map((coord, i) => {
            const down = region[i]!.map[coord.y]![coord.x - 1]!;
            if (down === '#') {
                return {
                    x: coord.x,
                    y: coord.y,
                    didMove: false,
                };
            }
            return {
                x: coord.x - 1,
                y: coord.y,
                didMove: true,
            };
        });
        if (lefts.some(left => left.didMove)) {
            const leftCoords = lefts.map(up => ({ x: up.x, y: up.y }));
            const leftId = coordsToSharedNodeId(leftCoords);
            const leftPath = `${node.path}L`;
            const existingPath = shortestPathToNode.get(leftId) ?? null;
            if (existingPath === null || existingPath.length > leftPath.length) {
                shortestPathToNode.set(leftId, leftPath);
                queuedNodes.push({
                    id: leftId,
                    path: leftPath,
                    coords: leftCoords,
                });
            }
        }

        const rights = node.coords.map((coord, i) => {
            const down = region[i]!.map[coord.y]![coord.x + 1]!;
            if (down === '#') {
                return {
                    x: coord.x,
                    y: coord.y,
                    didMove: false,
                };
            }
            return {
                x: coord.x + 1,
                y: coord.y,
                didMove: true,
            };
        });
        if (rights.some(right => right.didMove)) {
            const rightCoords = rights.map(up => ({ x: up.x, y: up.y }));
            const rightId = coordsToSharedNodeId(rightCoords);
            const rightPath = `${node.path}R`;
            const existingPath = shortestPathToNode.get(rightId) ?? null;
            if (existingPath === null || existingPath.length > rightPath.length) {
                shortestPathToNode.set(rightId, rightPath);
                queuedNodes.push({
                    id: rightId,
                    path: rightPath,
                    coords: rightCoords,
                });
            }
        }
    }
    return shortestPathToNode.get(endNodeId)!;
};

export const part2: Part = (input: string) => {
    const parsed = parse(input);

    let product = 1;
    for (const region of parsed) {
        product *= computeSharedMinMoves(region).length;
    }
    return product;
};
