import assert from 'node:assert/strict'
import test from 'node:test'
import { QueueEngine } from '../queue-engine'
import type { Job } from '../types'

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

test('QueueEngine - basic add and process', async () => {
  const results: number[] = []
  const engine = new QueueEngine(
    async (job: Job<number>) => {
      results.push(job.payload)
      return job.payload * 2
    },
    { autoStart: true, concurrency: 1 },
  )

  await engine.init()
  engine.add(10)
  engine.add(20)
  engine.add(30)

  await sleep(100)
  assert.equal(results.length, 3)
  assert.deepEqual(results.sort((a, b) => a - b), [10, 20, 30])

  await engine.shutdown()
})

test('QueueEngine - priority processing order', async () => {
  const order: string[] = []
  const engine = new QueueEngine(
    async (job: Job<string>) => {
      order.push(job.payload)
    },
    { autoStart: false, concurrency: 1 },
  )

  await engine.init()

  engine.add('low', 'low')
  engine.add('critical', 'critical')
  engine.add('normal', 'normal')
  engine.add('high', 'high')

  engine.start()
  await sleep(100)

  assert.deepEqual(order, ['critical', 'high', 'normal', 'low'])

  await engine.shutdown()
})

test('QueueEngine - retry on failure', async () => {
  let attempts = 0
  const engine = new QueueEngine(
    async () => {
      attempts++
      throw new Error('fail')
    },
    { autoStart: true, concurrency: 1 },
  )

  const failed: Job[] = []
  engine.on({
    onJobFailed: (job) => failed.push(job),
  })

  await engine.init()
  engine.add(null, 'normal', 3)

  await sleep(200)
  assert.equal(attempts, 3)
  assert.equal(failed.length, 1)
  assert.equal(failed[0].status, 'failed')

  await engine.shutdown()
})

test('QueueEngine - events', async () => {
  const events: string[] = []
  const engine = new QueueEngine(
    async (job: Job<number>) => job.payload,
    { autoStart: true, concurrency: 1 },
  )

  engine.on({
    onJobAdded: () => events.push('added'),
    onJobStarted: () => events.push('started'),
    onJobCompleted: () => events.push('completed'),
  })

  await engine.init()
  engine.add(42)

  await sleep(100)
  assert.ok(events.includes('added'))
  assert.ok(events.includes('started'))
  assert.ok(events.includes('completed'))

  await engine.shutdown()
})

test('QueueEngine - queue size', async () => {
  const engine = new QueueEngine(
    async (job: Job<number>) => job.payload,
    { autoStart: false, concurrency: 1 },
  )

  await engine.init()
  engine.add(1)
  engine.add(2)
  engine.add(3)

  assert.equal(engine.queueSize, 3)
  await engine.shutdown()
})
