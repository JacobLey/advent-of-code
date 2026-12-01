# @aoc/lib

Helpers shared across days and years. Each file `src/<name>.ts` is its own entry point, imported as
`@aoc/lib/<name>`:

```ts
// lib/src/my-helper.ts
export const myHelper = ...

// years/2026/src/day-04.ts
import { myHelper } from '@aoc/lib/my-helper';
```

Every year's package already depends on `@aoc/lib`.
