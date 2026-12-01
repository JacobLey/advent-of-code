/**
 * Returned by a part that isn't solved yet. `aoc run` prints it as "NOT DONE YET".
 */
export const NOT_DONE = Symbol('NOT DONE YET');

/**
 * What a part returns: the answer to submit, or {@link NOT_DONE}.
 */
export type Answer = bigint | number | string | typeof NOT_DONE;

/**
 * One part of a day's puzzle. It receives the input file's contents exactly as saved: nothing is trimmed, so
 * the trailing newline is still there. It may be `async`.
 */
export type Part = (input: string) => Answer | Promise<Answer>;
