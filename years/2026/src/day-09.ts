import type { Part } from '@aoc/cli/solution';
import { enumSchema } from 'juniper';
import { makeValidator } from 'juniper-validator';

type Chars = '7' | '#' | '-' | '.' | 'F' | 'J' | 'L' | '|';

type Traces =
    | {
          char: '7';
          flow: {
              top: false;
              bottom: true;
              left: true;
              right: false;
          };
      }
    | {
          char: '#';
          flow: {
              top: false;
              bottom: false;
              left: false;
              right: false;
          };
      }
    | {
          char: '-';
          flow: {
              top: false;
              bottom: false;
              left: true;
              right: true;
          };
      }
    | {
          char: '.';
          flow: null;
      }
    | {
          char: 'F';
          flow: {
              top: false;
              bottom: true;
              left: false;
              right: true;
          };
      }
    | {
          char: 'J';
          flow: {
              top: true;
              bottom: false;
              left: true;
              right: false;
          };
      }
    | {
          char: 'L';
          flow: {
              top: true;
              bottom: false;
              left: false;
              right: true;
          };
      }
    | {
          char: '|';
          flow: {
              top: true;
              bottom: true;
              left: false;
              right: false;
          };
      };
interface Coords {
    x: number;
    y: number;
}

const charSchema = enumSchema({ enum: ['7', '#', '-', '.', 'F', 'J', 'L', '|'] as const });
const charSchemaChecker: (x: unknown) => asserts x is Chars = makeValidator(charSchema).assert;

const parseMatrix = (input: string): Traces[][] =>
    input
        .trim()
        .split('\n')
        .map(row =>
            row.split('').map(char => {
                charSchemaChecker(char);

                switch (char) {
                    case '.': {
                        return {
                            char,
                            flow: null,
                        };
                    }
                    case '#': {
                        return {
                            char,
                            flow: {
                                top: false,
                                bottom: false,
                                left: false,
                                right: false,
                            },
                        };
                    }
                    case '-': {
                        return {
                            char,
                            flow: {
                                top: false,
                                bottom: false,
                                left: true,
                                right: true,
                            },
                        };
                    }
                    case '|': {
                        return {
                            char,
                            flow: {
                                top: true,
                                bottom: true,
                                left: false,
                                right: false,
                            },
                        };
                    }
                    case 'J': {
                        return {
                            char,
                            flow: {
                                top: true,
                                bottom: false,
                                left: true,
                                right: false,
                            },
                        };
                    }
                    case 'L': {
                        return {
                            char,
                            flow: {
                                top: true,
                                bottom: false,
                                left: false,
                                right: true,
                            },
                        };
                    }
                    case 'F': {
                        return {
                            char,
                            flow: {
                                top: false,
                                bottom: true,
                                left: false,
                                right: true,
                            },
                        };
                    }
                    case '7': {
                        return {
                            char,
                            flow: {
                                top: false,
                                bottom: true,
                                left: true,
                                right: false,
                            },
                        };
                    }
                    default: {
                        throw new Error('SHOULD NEVER HAPPEN');
                    }
                }
            })
        );

const getTraceCost = (char: Chars): number | null => {
    // eslint-disable-next-line @typescript-eslint/switch-exhaustiveness-check -- annoying
    switch (char) {
        case '|': {
            return 2;
        }
        case '-': {
            return 3;
        }
        case 'F': {
            return 5;
        }
        case '7': {
            return 7;
        }
        case 'L': {
            return 11;
        }
        case 'J': {
            return 13;
        }
        default: {
            return null;
        }
    }
};

const computeCost = (matrix: Traces[][]): number => {
    let sum = 0;
    for (const [y, row] of matrix.entries()) {
        for (const [x, trace] of row.entries()) {
            const traceCost = getTraceCost(trace.char);
            if (traceCost !== null) {
                sum += traceCost * (1 + y + x * 1000);
            }
        }
    }
    return sum;
};

const applyNaiveUpdate = (matrix: Traces[][]): number => {
    let updates = 0;
    for (const [y, row] of matrix.entries()) {
        // eslint-disable-next-line sonarjs/too-many-break-or-continue-in-loop -- Easier
        for (const [x, trace] of row.entries()) {
            if (trace.char !== '.') {
                continue;
            }
            const top = matrix[y - 1]?.[x];
            const bottom = matrix[y + 1]?.[x];
            const left = matrix[y]?.[x - 1];
            const right = matrix[y]?.[x + 1];

            const isTopFlow = top ? (top.flow?.bottom ?? null) : false;
            const isBottomFlow = bottom ? (bottom.flow?.top ?? null) : false;
            const isLeftFlow = left ? (left.flow?.right ?? null) : false;
            const isRightFlow = right ? (right.flow?.left ?? null) : false;

            if (isTopFlow === true) {
                if (isBottomFlow === true) {
                    ++updates;
                    row[x] = {
                        char: '|',
                        flow: {
                            top: true,
                            bottom: true,
                            left: false,
                            right: false,
                        },
                    };
                    continue;
                }
                if (isLeftFlow === true) {
                    ++updates;
                    row[x] = {
                        char: 'J',
                        flow: {
                            top: true,
                            bottom: false,
                            left: true,
                            right: false,
                        },
                    };
                    continue;
                }
                if (isRightFlow === true) {
                    ++updates;
                    row[x] = {
                        char: 'L',
                        flow: {
                            top: true,
                            bottom: false,
                            left: false,
                            right: true,
                        },
                    };
                    continue;
                }
            } else if (isBottomFlow === true) {
                if (isLeftFlow === true) {
                    ++updates;
                    row[x] = {
                        char: '7',
                        flow: {
                            top: false,
                            bottom: true,
                            left: true,
                            right: false,
                        },
                    };
                    continue;
                }
                if (isRightFlow === true) {
                    ++updates;
                    row[x] = {
                        char: 'F',
                        flow: {
                            top: false,
                            bottom: true,
                            left: false,
                            right: true,
                        },
                    };
                    continue;
                }
            } else if (isLeftFlow === true && isRightFlow === true) {
                ++updates;
                row[x] = {
                    char: '-',
                    flow: {
                        top: false,
                        bottom: false,
                        left: true,
                        right: true,
                    },
                };
                continue;
            }

            if (isTopFlow === false) {
                if (isBottomFlow === false) {
                    ++updates;
                    row[x] = {
                        char: '-',
                        flow: {
                            top: false,
                            bottom: false,
                            left: true,
                            right: true,
                        },
                    };
                    continue;
                }
                if (isLeftFlow === false) {
                    ++updates;
                    row[x] = {
                        char: 'F',
                        flow: {
                            top: false,
                            bottom: true,
                            left: false,
                            right: true,
                        },
                    };
                    continue;
                }
                if (isRightFlow === false) {
                    ++updates;
                    row[x] = {
                        char: '7',
                        flow: {
                            top: false,
                            bottom: true,
                            left: true,
                            right: false,
                        },
                    };
                    continue;
                }
            }
            if (isBottomFlow === false) {
                if (isLeftFlow === false) {
                    ++updates;
                    row[x] = {
                        char: 'L',
                        flow: {
                            top: true,
                            bottom: false,
                            left: false,
                            right: true,
                        },
                    };
                    continue;
                }
                if (isRightFlow === false) {
                    ++updates;
                    row[x] = {
                        char: 'J',
                        flow: {
                            top: true,
                            bottom: false,
                            left: true,
                            right: false,
                        },
                    };
                }
            } else if (isLeftFlow === false && isRightFlow === false) {
                ++updates;
                row[x] = {
                    char: '|',
                    flow: {
                        top: true,
                        bottom: true,
                        left: false,
                        right: false,
                    },
                };
            }
        }
    }
    return updates;
};

export const part1: Part = (input: string) => {
    const matrix = parseMatrix(input);

    const mutatedMatrix = matrix.map(row => [...row]);
    let didApplyChanges: boolean;
    do {
        didApplyChanges = applyNaiveUpdate(mutatedMatrix) > 0;
    } while (didApplyChanges);

    return computeCost(mutatedMatrix);
};

export const part2: Part = (input: string) => {
    const matrix = parseMatrix(input);

    const mutatedMatrix: Traces[][] = [];
    let dots = 0;
    for (const row of matrix) {
        mutatedMatrix.push([...row]);
        for (const trace of row) {
            if (trace.char === '.') {
                ++dots;
            }
        }
    }

    const getEdges = ({ x, y }: Coords): [Coords, Coords] | null => {
        const { char } = mutatedMatrix[y]![x]!;
        if (char === '#' || char === '.') {
            return null;
        }
        switch (char) {
            case '-': {
                return [
                    {
                        x: x + 1,
                        y,
                    },
                    {
                        x: x - 1,
                        y,
                    },
                ];
            }
            case '|': {
                return [
                    {
                        x,
                        y: y + 1,
                    },
                    {
                        x,
                        y: y - 1,
                    },
                ];
            }
            case 'J': {
                return [
                    {
                        x,
                        y: y - 1,
                    },
                    {
                        x: x - 1,
                        y,
                    },
                ];
            }
            case 'L': {
                return [
                    {
                        x: x + 1,
                        y,
                    },
                    {
                        x,
                        y: y - 1,
                    },
                ];
            }
            case '7': {
                return [
                    {
                        x,
                        y: y + 1,
                    },
                    {
                        x: x - 1,
                        y,
                    },
                ];
            }
            case 'F': {
                return [
                    {
                        x: x + 1,
                        y,
                    },
                    {
                        x,
                        y: y + 1,
                    },
                ];
            }
            default: {
                throw new Error('SHOULD NOT HAPPEN');
            }
        }
    };

    while (dots > 0) {
        dots -= applyNaiveUpdate(mutatedMatrix);
        if (dots === 0) {
            break;
        }

        let distinctLoopId = 0;
        const distinctLoopsByCoords = new Map<number, Map<number, symbol>>();
        const setLoop = (coords: Coords, sym: symbol): void => {
            distinctLoopsByCoords.getOrInsertComputed(coords.x, () => new Map()).set(coords.y, sym);
        };
        for (const [y, row] of mutatedMatrix.entries()) {
            // eslint-disable-next-line sonarjs/too-many-break-or-continue-in-loop -- its easier
            for (const x of row.keys()) {
                if (distinctLoopsByCoords.get(x)?.has(y) ?? false) {
                    continue;
                }
                const edges = getEdges({ x, y });
                if (!edges) {
                    continue;
                }
                const distinctLoopSym = Symbol(distinctLoopId);
                ++distinctLoopId;
                setLoop({ x, y }, distinctLoopSym);

                for (const edge of edges) {
                    let forward: Coords | null = edge;
                    let backward = { x, y };
                    do {
                        setLoop(forward, distinctLoopSym);
                        const nextTrace = getEdges(forward);
                        if (nextTrace) {
                            const current = forward;
                            forward =
                                nextTrace[0].x === backward.x && nextTrace[0].y === backward.y
                                    ? nextTrace[1]
                                    : nextTrace[0];
                            backward = current;
                        } else {
                            forward = null;
                        }
                    } while (forward);
                }
            }
        }

        for (const [y, row] of mutatedMatrix.entries()) {
            // eslint-disable-next-line sonarjs/too-many-break-or-continue-in-loop -- its easier
            for (const [x, trace] of row.entries()) {
                if (trace.char !== '.') {
                    continue;
                }
                const sym = distinctLoopsByCoords.get(x)?.get(y) ?? null;
                if (!sym) {
                    continue;
                }
                const top = mutatedMatrix[y - 1]?.[x] ?? null;
                const isTopDotInSameLoop =
                    top?.char === '.' && distinctLoopsByCoords.get(x)?.get(y - 1) === sym;
                const isTopBlocked = !top || ['#', '-', 'J', 'L'].includes(top.char);
                // Const isTopIsConnected = (top && isTopIsSameLoop && (top.char === '|' || top.char === '7' || top.char === 'F')) ?? false;

                const bottom = mutatedMatrix[y + 1]?.[x] ?? null;
                const isBottomDotInSameLoop =
                    bottom?.char === '.' && distinctLoopsByCoords.get(x)?.get(y + 1) === sym;
                const isBottomBlocked = !bottom || ['#', '-', '7', 'F'].includes(bottom.char);
                // Const isBottomIsConnected = (bottom && isBottomIsSameLoop && (bottom.char === '|' || bottom.char === 'J' || bottom.char === 'L')) ?? false;

                const left = mutatedMatrix[y]?.[x - 1] ?? null;
                const isLeftDotInSameLoop =
                    left?.char === '.' && distinctLoopsByCoords.get(x - 1)?.get(y) === sym;
                const isLeftBlocked = !left || ['#', '|', 'J', '7'].includes(left.char);
                // Const isLeftIsConnected = (left && isLeftIsSameLoop && (left.char === '-' || left.char === 'L' || left.char === 'F')) ?? false;

                const right = mutatedMatrix[y]?.[x + 1] ?? null;
                const isRightDotInSameLoop =
                    right?.char === '.' && distinctLoopsByCoords.get(x + 1)?.get(y) === sym;
                const isRightBlocked = !right || ['#', '|', 'L', 'F'].includes(right.char);
                // Const isRightIsConnected = (right && isRightIsSameLoop && (right.char === '-' || right.char === 'J' || right.char === '7')) ?? false;

                if (isTopDotInSameLoop) {
                    if (isBottomBlocked) {
                        --dots;
                        row[x] = {
                            char: '-',
                            flow: {
                                top: false,
                                bottom: false,
                                left: true,
                                right: true,
                            },
                        };
                    } else if (isLeftBlocked) {
                        --dots;
                        row[x] = {
                            char: 'F',
                            flow: {
                                top: false,
                                bottom: true,
                                left: false,
                                right: true,
                            },
                        };
                    } else if (isRightBlocked) {
                        --dots;
                        row[x] = {
                            char: '7',
                            flow: {
                                top: false,
                                bottom: true,
                                left: true,
                                right: false,
                            },
                        };
                    }
                } else if (isBottomDotInSameLoop) {
                    if (isTopBlocked) {
                        --dots;
                        row[x] = {
                            char: '-',
                            flow: {
                                top: false,
                                bottom: false,
                                left: true,
                                right: true,
                            },
                        };
                    } else if (isLeftBlocked) {
                        --dots;
                        row[x] = {
                            char: 'L',
                            flow: {
                                top: true,
                                bottom: false,
                                left: false,
                                right: true,
                            },
                        };
                    } else if (isRightBlocked) {
                        --dots;
                        row[x] = {
                            char: 'J',
                            flow: {
                                top: true,
                                bottom: false,
                                left: true,
                                right: false,
                            },
                        };
                    }
                } else if (isLeftDotInSameLoop) {
                    if (isTopBlocked) {
                        --dots;
                        row[x] = {
                            char: 'F',
                            flow: {
                                top: false,
                                bottom: true,
                                left: false,
                                right: true,
                            },
                        };
                    } else if (isBottomBlocked) {
                        --dots;
                        row[x] = {
                            char: 'L',
                            flow: {
                                top: true,
                                bottom: false,
                                left: false,
                                right: true,
                            },
                        };
                    } else if (isRightBlocked) {
                        --dots;
                        row[x] = {
                            char: '|',
                            flow: {
                                top: true,
                                bottom: true,
                                left: false,
                                right: false,
                            },
                        };
                    }
                } else if (isRightDotInSameLoop) {
                    if (isTopBlocked) {
                        --dots;
                        row[x] = {
                            char: '7',
                            flow: {
                                top: false,
                                bottom: true,
                                left: true,
                                right: false,
                            },
                        };
                    } else if (isBottomBlocked) {
                        --dots;
                        row[x] = {
                            char: 'J',
                            flow: {
                                top: true,
                                bottom: false,
                                left: true,
                                right: false,
                            },
                        };
                    } else if (isLeftBlocked) {
                        --dots;
                        row[x] = {
                            char: '|',
                            flow: {
                                top: true,
                                bottom: true,
                                left: false,
                                right: false,
                            },
                        };
                    }
                }
            }
        }
    }

    return computeCost(mutatedMatrix);
};
