import type { Part } from '@aoc/cli/solution';

const parseNodes = (input: string): Map<string, Set<string>> => {
    const map = new Map<string, Set<string>>();
    const lines = input.split('\n');
    for (const line of lines) {
        const [source, commaTargets] = line.split('-') as [string, string];
        const targets = commaTargets.split(',');

        const sourceSet = map.getOrInsertComputed(source, () => new Set());
        for (const target of targets) {
            sourceSet.add(target);
            const targetSet = map.getOrInsertComputed(target, () => new Set());
            targetSet.add(source);
        }
    }
    return map;
};

const removeNodeFromMap = (node: string, map: Map<string, Set<string>>): void => {
    const neighbors = map.get(node);
    if (!neighbors) {
        return;
    }
    for (const neighbor of neighbors) {
        map.get(neighbor)!.delete(node);
    }
    map.delete(node);
};

export const part1: Part = (input: string) => {
    const map = parseNodes(input);

    let outerRing = new Set<string>();

    for (const [node, neighbors] of map) {
        if (neighbors.size <= 3) {
            outerRing.add(node);
        }
    }

    do {
        const innerRing = new Set<string>();
        for (const node of outerRing) {
            const neighbors = map.get(node)!;
            for (const neighbor of neighbors) {
                if (!outerRing.has(neighbor)) {
                    innerRing.add(neighbor);
                }
            }
        }
        for (const node of outerRing) {
            removeNodeFromMap(node, map);
        }
        outerRing = innerRing;
    } while (outerRing.size > 1);

    const [result] = outerRing;
    return result!;
};

type Mutation = (xy: [number, number]) => [number, number];
const noopMutation: Mutation = xy => xy;

export const part2: Part = (input: string) => {
    const map = parseNodes(input);

    const nodeToCoordinates = new Map<string, [number, number]>();
    const coordinates = new Map<number, Map<number, string>>();

    const addCoordinate = (node: string, xy: [number, number]): void => {
        nodeToCoordinates.set(node, xy);
        coordinates.getOrInsertComputed(xy[0], () => new Map()).set(xy[1], node);
    };
    const getCoordinate = (xy: [number, number]): string => coordinates.get(xy[0])!.get(xy[1])!;

    const [firstCorner, [firstCornerNeighbor]] = map
        .entries()
        .find(([, entries]) => entries.size === 2)!;

    let lastNeighbor = firstCornerNeighbor!;
    let neighbor = firstCorner;
    let width = 0;
    addCoordinate(neighbor, [width, 0]);
    do {
        ++width;
        const nextNeighbor = map
            .get(neighbor)!
            .keys()
            .find(
                potentialNeighbor =>
                    potentialNeighbor !== lastNeighbor && map.get(potentialNeighbor)!.size < 4
            )!;
        lastNeighbor = neighbor;
        neighbor = nextNeighbor;
        addCoordinate(neighbor, [width, 0]);
    } while (map.get(neighbor)!.size !== 2);

    let height = 0;
    do {
        for (let x = 0; x <= width; ++x) {
            const node = getCoordinate([x, height]);
            const nextNeighbor = map
                .get(node)!
                .keys()
                .find(potentialNeighbor => !nodeToCoordinates.has(potentialNeighbor))!;
            addCoordinate(nextNeighbor, [x, height + 1]);
        }
        ++height;
    } while (map.get(getCoordinate([0, height]))!.size > 2);

    const one = nodeToCoordinates.get('1')!;
    const expectedOne = [47, 30] as const;

    const two = nodeToCoordinates.get('2')!;
    // 2: [29, 59]

    const three = nodeToCoordinates.get('3')!;
    // 3: [56, 35]

    // There are 3 _possible_ mutations we need to apply to our coordinate system, to achieve the "expected"
    // 1) Rotate 90/180/270
    // 2) Flip on Y
    // 3) Translate
    let mutate: Mutation = noopMutation;

    const rotate90: Mutation = ([x, y]) => [y, width - x];
    const rotate180: Mutation = xy => rotate90(rotate90(xy));
    const rotate270: Mutation = xy => rotate90(rotate180(xy));

    // First, do we need to rotate?
    // In expected case, 3 is "rightmost"
    for (const rotationMutation of [rotate90, rotate180, rotate270]) {
        const rotated1x = rotationMutation(one)[0];
        const rotated2x = rotationMutation(two)[0];
        const rotated3x = rotationMutation(three)[0];

        if (rotated3x > rotated1x && rotated3x > rotated2x) {
            mutate = rotationMutation;
            break;
        }
    }

    const flip: Mutation = ([x, y]) => [x, height - y];

    // Second, do we need to flip?
    // In expected case, 2 is the highest
    const tallest = mutate(two)[1];
    const shortest = mutate(one)[1];
    if (tallest < shortest) {
        const oldMutation = mutate;
        mutate = xy => flip(oldMutation(xy));
    }

    const finalOneCoord = mutate(one);
    const deltaX = expectedOne[0] - finalOneCoord[0];
    const deltaY = expectedOne[1] - finalOneCoord[1];

    const [result2026x, result2026y] = mutate(nodeToCoordinates.get('2026')!);
    return `${result2026x + deltaX},${result2026y + deltaY}`;
};
