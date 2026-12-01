# Advent of Code

My solutions to [Advent of Code](https://adventofcode.com), in TypeScript. Node.js runs the `.ts` files
directly, so there is no build step.

## Layout

- `years/<year>/src/day-NN.ts`: one file per day, exporting `part1` and `part2`. Each part gets the input file's
  contents exactly as saved (the trailing newline included) and returns the answer, or `NOT_DONE` until it's solved.
- `years/<year>/inputs/NN/`: the day's input files. `input.txt` is the puzzle input; save examples beside it under
  any name (`example.txt`, `example-2.txt`...). The folder is git-ignored, since
  [inputs aren't meant to be shared](https://adventofcode.com/about#faq_copying).
- `lib/src/`: helpers shared across days and years. A file `lib/src/<name>.ts` is imported as `@aoc/lib/<name>`.
- `cli/`: the `aoc` command that runs a day and creates new ones.

## Running

Open the folder in its devcontainer (Node.js and pnpm, with `pnpm install` already run and `aoc` on PATH), or
install Node.js 24.15+ and pnpm yourself and run `pnpm install`.

```sh
pnpm aoc run --year 2026 --day 1                    # both parts, on inputs/01/input.txt
pnpm aoc run --year 2026 --day 1 --input example    # on inputs/01/example.txt
pnpm aoc run --year 2026 --day 1 --part 2           # one part
pnpm aoc new --year 2027                            # a new year: its package and days 1-12
pnpm aoc new --year 2027 --day 13                   # one more day
```

In the devcontainer `aoc ...` works on its own; elsewhere, `pnpm -s aoc ...` leaves out pnpm's own lines.

## Checks

TypeScript is strict and ESLint uses [`@leyman/eslint-config`](https://www.npmjs.com/package/@leyman/eslint-config).

```sh
pnpm check     # typecheck, lint and format check
pnpm format    # format with Biome
pnpm lint --fix
```
