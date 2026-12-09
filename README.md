# Metadata Filter Engine

A small, dependency-free TypeScript library for metadata-driven filters, scoped persistence and clearing user filters without losing configured defaults.

Independent, AI-assisted portfolio project using original implementation and synthetic examples. It does not contain employer source code or customer data.

## Quick start

Requires Node.js 22.16+.

```sh
npm test
```

## Example

```ts
import { createFilterEngine } from './src/index.ts';
const engine = createFilterEngine([
  { key: 'owner', defaultValues: ['me'] },
  { key: 'status', allowedValues: ['draft', 'live'] },
], 'inventory', sessionStorage);
const filters = engine.update(engine.load(), 'status', ['live']);
engine.clearAll(); // { owner: ['me'] }
```

Run the CLI example: `node --experimental-strip-types examples/demo.ts`.

## Design

Schema controls defaults and validation. State is scoped by screen, malformed storage is handled gracefully, and an explicitly cleared default is distinguished from an absent stored value. Matching uses OR within a field and AND across fields. The engine is independent of UI frameworks and storage can be injected in tests.

This is a source library, not a published npm package. It handles primitive flat fields, not arbitrary nested query expressions or backend authorization.
