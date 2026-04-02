# queue-engine

A lightweight, type-safe job queue engine for Node.js with priority support, automatic retries, file-based persistence, and configurable concurrency.

## Features

- **Priority queue** — Jobs are processed in order: `critical` > `high` > `normal` > `low`
- **Automatic retries** — Failed jobs are retried up to a configurable `maxAttempts`
- **Concurrency control** — Process multiple jobs in parallel with configurable worker concurrency
- **File-based persistence** — Queue state survives restarts
- **Event-driven** — Subscribe to lifecycle events (`onJobAdded`, `onJobStarted`, `onJobCompleted`, `onJobFailed`, `onDrain`)
- **Type-safe** — Full TypeScript support with generic payload and result types
- **Zero dependencies** — Only TypeScript for development

## Installation

```bash
npm install
npm run build
```

## Quick Start

```ts
import { QueueEngine, type Job } from 'queue-engine'

const engine = new QueueEngine<string, string>(
  async (job: Job<string>) => {
    console.log(`Processing: ${job.payload}`)
    return `done: ${job.payload}`
  },
  { concurrency: 2, autoStart: true },
)

await engine.init()

engine.add('send welcome email', 'high')
engine.add('generate report', 'normal')
engine.add('cleanup temp files', 'low')
```

## API

### `QueueEngine<TPayload, TResult>`

#### Constructor

```ts
new QueueEngine(handler: JobHandler<TPayload, TResult>, options?: QueueEngineOptions)
```

#### Options

| Option | Type | Default | Description |
|---|---|---|---|
| `concurrency` | `number` | `3` | Max jobs processed in parallel |
| `persistencePath` | `string` | `''` | File path for queue state persistence (disabled if empty) |
| `autoStart` | `boolean` | `true` | Start processing jobs automatically after `init()` |

#### Methods

| Method | Description |
|---|---|
| `init()` | Loads persisted state and optionally starts the worker |
| `add(payload, priority?, maxAttempts?)` | Add a job to the queue. Returns the created `Job` |
| `start()` | Start the worker |
| `stop()` | Stop the worker (finishes current job) |
| `shutdown()` | Stop and persist state to disk |
| `clear()` | Remove all jobs from the queue |
| `getJob(id)` | Get a job by ID (pending, completed, or failed) |

#### Properties

| Property | Type | Description |
|---|---|---|
| `queueSize` | `number` | Number of pending jobs |
| `isActive` | `boolean` | Whether the worker is running |
| `pendingJobs` | `Job[]` | All pending jobs |
| `completedJobsList` | `Job[]` | All completed jobs |
| `failedJobsList` | `Job[]` | All failed jobs |

#### Events

```ts
engine.on({
  onJobAdded: (job) => { },
  onJobStarted: (job) => { },
  onJobCompleted: (job, result) => { },
  onJobFailed: (job, error) => { },
  onDrain: () => { },
})
```

### `Job<T>`

| Property | Type | Description |
|---|---|---|
| `id` | `string` | Unique job identifier (UUID) |
| `payload` | `T` | User-defined job data |
| `priority` | `JobPriority` | `'low' | 'normal' | 'high' | 'critical'` |
| `status` | `JobStatus` | `'pending' | 'processing' | 'completed' | 'failed'` |
| `attempts` | `number` | Current attempt count |
| `maxAttempts` | `number` | Max retries before marking as failed |
| `createdAt` | `number` | Timestamp when job was created |
| `updatedAt` | `number` | Timestamp of last status change |
| `startedAt` | `number?` | Timestamp when processing started |
| `completedAt` | `number?` | Timestamp when job finished |
| `error` | `string?` | Error message if job failed |

## Examples

### Basic usage

```ts
const engine = new QueueEngine<string, string>(
  async (job) => {
    await new Promise(r => setTimeout(r, 100))
    return `done: ${job.payload}`
  },
  { concurrency: 2, autoStart: true },
)

engine.on({
  onJobCompleted: (job, result) => console.log(`${job.payload} -> ${result}`),
  onJobFailed: (job, error) => console.error(`${job.payload} failed: ${error.message}`),
  onDrain: () => console.log('Queue is empty'),
})

await engine.init()

engine.add('send welcome email', 'high')
engine.add('generate monthly report', 'normal')
engine.add('cleanup temp files', 'low')
engine.add('process payment', 'critical')

await new Promise(r => setTimeout(r, 1000))
await engine.shutdown()
```

### Retries with failure handling

```ts
const engine = new QueueEngine<{ url: string }, { status: number }>(
  async (job) => {
    console.log(`Fetching ${job.payload.url} (attempt ${job.attempts})`)

    if (Math.random() < 0.7) {
      throw new Error('Network error')
    }

    return { status: 200 }
  },
  { concurrency: 3, autoStart: true },
)

engine.on({
  onJobCompleted: (job, result) => console.log(`[OK] ${job.payload.url} -> ${JSON.stringify(result)}`),
  onJobFailed: (job, error) => console.log(`[FAILED] ${job.payload.url} after ${job.attempts} attempts`),
})

await engine.init()

engine.add({ url: 'https://api.example.com/users' }, 'high', 3)

await new Promise(r => setTimeout(r, 2000))
await engine.shutdown()
```

### With persistence

```ts
const engine = new QueueEngine<string>(
  async (job) => {
    console.log(`Processing: ${job.payload}`)
  },
  {
    concurrency: 2,
    persistencePath: './queue-state.json',
    autoStart: true,
  },
)

await engine.init()
engine.add('task that survives restart', 'normal')

// Graceful shutdown persists state
process.on('SIGINT', async () => {
  await engine.shutdown()
  process.exit(0)
})
```

## Running Examples

```bash
npx tsx examples/basic.ts
npx tsx examples/retries.ts
```

## Running Tests

```bash
npm run build
node --test dist/__tests__/*.test.js
```

## Architecture

```
QueueEngine
  ├── PriorityQueue   # Orders jobs by priority (FIFO within same level)
  ├── Worker          # Polls queue and executes handler with concurrency control
  └── Persistence     # Saves/loads queue state to JSON file
```

## License

MIT
