import type { Part } from '@aoc/cli/solution';
import { enumSchema, mergeSchema } from 'juniper';
import { makeValidator } from 'juniper-validator';

type Waypoints = 'b' | 'g' | 'o' | 'r' | 'v' | 'y';
type Codes = '?' | Waypoints;
const waypoints = ['r', 'o', 'y', 'g', 'b', 'v'] as const;

const waypointSchema = enumSchema({ enum: waypoints });
const inputSchema = mergeSchema().oneOf([waypointSchema, enumSchema({ enum: ['?'] })]);
const inputSchemaChecker: (x: unknown) => asserts x is Codes = makeValidator(inputSchema).assert;

export const part1: Part = (input: string) => {
    const barcodes = input
        .trim()
        .split('\n')
        .map(barcode => {
            const symbols = barcode.split('');
            return symbols.map(code => {
                inputSchemaChecker(code);
                return code;
            });
        });

    const doesInputFulfillBarcode = ({
        inputCodes,
        barcode,
    }: {
        inputCodes: Codes[];
        barcode: Codes[];
    }): boolean => {
        const nextInputCodes: typeof inputCodes = [];
        for (const [index, inputCode] of inputCodes.entries()) {
            if (index >= barcode.length) {
                return true;
            }
            const barcodeRequirement = barcode[index]!;
            if (inputCode === '?' || inputCode === barcodeRequirement) {
                nextInputCodes.push(barcodeRequirement);
            } else if (barcodeRequirement === '?') {
                nextInputCodes.push(inputCode);
            } else {
                return false;
            }
        }
        return doesInputFulfillBarcode({
            inputCodes: nextInputCodes,
            barcode: barcode.slice(inputCodes.length),
        });
    };

    const getMinimumCodeLengthForBarcode = (barcode: Codes[]): number => {
        for (let length = 1; length <= barcode.length; ++length) {
            if (
                doesInputFulfillBarcode({
                    inputCodes: Array.from({ length }, () => '?'),
                    barcode,
                })
            ) {
                return length;
            }
        }
        throw new Error('THIS SHOULD NEVER HAPPEN');
    };

    let sum = 0;

    for (const barcode of barcodes) {
        sum += getMinimumCodeLengthForBarcode(barcode);
    }

    return sum;
};

export const part2: Part = async (input: string) => part1(input.replaceAll('\n', ''));
