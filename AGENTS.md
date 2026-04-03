# AGENTS.md

## Project Overview

queue-engine is a lightweight, type-safe job queue engine for Node.js with priority support, automatic retries, file-based persistence, and configurable concurrency.

## Tech Stack

- **Runtime**: Node.js 20+
- **Language**: TypeScript 5.3+
- **Module system**: ES modules (`"module": "NodeNext"`)
- **Testing**: Node.js built-in `node:test` + `node:assert/strict`
- **Zero runtime dependencies**

## Project Structure

```
src/
  index.ts              # Public exports
  types.ts              # Shared type definitions
  queue-engine.ts       # Main orchestrator class
  priority-queue.ts     # Priority-based queue implementation
  worker.ts             # Job processor with concurrency control
  persistence.ts        # File-based state persistence
  __tests__/            # Test files (co-located)
examples/
  basic.ts              # Basic usage demo
  retries.ts            # Retry/failure handling demo
dist/                   # Compiled output (gitignored)
```

## Commands

```bash
npm run build          # Compile TypeScript
npm run dev            # Watch mode compilation
node --test dist/__tests__/*.test.js   # Run tests
npx tsx examples/basic.ts              # Run an example
```

## Code Conventions

- **No comments** unless explicitly requested
- **No emojis** in code or documentation
- **Concise responses** — avoid unnecessary explanations
- **TypeScript strict mode** — no `any`, proper generics
- **Naming**: PascalCase for classes/types, camelCase for variables/functions
- **Imports**: relative paths, group external vs internal
- **Error handling**: throw `Error` instances, never strings
- **Async**: always use `async/await`, never raw promises

## Architecture

```
QueueEngine<TPayload, TResult>
  ├── PriorityQueue<TPayload>   # Insertion-sorted by priority weight
  ├── Worker<TPayload, TResult> # Polls queue, runs handler, manages concurrency
  └── Persistence               # Debounced JSON file save/load
```

### Key Design Decisions

- **Generic types**: `QueueEngine<TPayload, TResult>` propagates types through events and handlers
- **Debounced persistence**: `scheduleSave()` uses a 100ms delay to batch writes
- **Drain event**: Fires once when queue empties, resets when new work arrives
- **Retry logic**: Failed jobs with remaining attempts are re-enqueued automatically

## Testing Guidelines

- Use `node:test` (built-in, no extra deps)
- Use `node:assert/strict` for assertions
- Test files live in `src/__tests__/` with `.test.ts` suffix
- Tests use synchronous `test()` for sync code, `async` for async code
- Always call `await engine.shutdown()` after tests to clean up workers
- Rebuild before running tests: `npm run build && node --test dist/__tests__/*.test.js`

## Git Workflow

- Branch: `development`
- Commit style: conventional commits (`feat:`, `fix:`, `chore:`, `docs:`)
- Keep commits atomic — one logical change per commit
- Never commit `dist/` or `node_modules/`
