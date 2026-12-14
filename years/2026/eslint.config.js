import configGenerator from '@leyman/eslint-config';
import packageJson from './package.json' with { type: 'json' };

export default [
    ...(await configGenerator({ configUrl: import.meta.url, node: true, packageJson })),
    {
        rules: {
            // Puzzles are full of one-off numbers: naming each adds nothing
            '@typescript-eslint/no-magic-numbers': 'off',
            // A grid walk skips cells with `continue` far more readably than it nests conditions
            'sonarjs/too-many-break-or-continue-in-loop': 'off',
            // A loop body wrapped in its condition often reads more directly than an inverted early `continue`
            'unicorn/prefer-continue': 'off',
        },
    },
    {
        files: ['**/*.ts'],
        rules: {
            // A puzzle often handles a few values of a union and lets `default` take the rest
            '@typescript-eslint/switch-exhaustiveness-check': [
                'error',
                { considerDefaultExhaustiveForUnions: true },
            ],
        },
    },
];
