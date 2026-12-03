import type { Part } from '@aoc/cli/solution';
import { enumSchema } from 'juniper';
import { makeValidator } from 'juniper-validator';

type Waypoints = 'b' | 'g' | 'o' | 'r' | 'v' | 'y';
const waypoints = ['r', 'o', 'y', 'g', 'b', 'v'] as const;
const nextWaypoints = [...waypoints, ...waypoints];

const distanceToWaypoints = new Map<Waypoints, Map<Waypoints, number>>();
for (const [index, char] of waypoints.entries()) {
    const distanceToWaypoint = new Map<Waypoints, number>();
    for (const targetChar of waypoints) {
        const distance = nextWaypoints.indexOf(targetChar, index + 1) - index;
        distanceToWaypoint.set(targetChar, distance);
    }
    distanceToWaypoints.set(char, distanceToWaypoint);
}

const waypointSchema = enumSchema({ enum: waypoints });
const waypointSchemaChecker: (x: unknown) => asserts x is Waypoints =
    makeValidator(waypointSchema).assert;

export const part1: Part = (input: string) => {
    let sum = 0;
    let lastChar: Waypoints = 'r';
    for (const char of input) {
        waypointSchemaChecker(char);
        sum += distanceToWaypoints.get(lastChar)!.get(char)!;
        lastChar = char;
    }
    return sum;
};

export const part2: Part = (input: string) => input.length * 6 - 5;
