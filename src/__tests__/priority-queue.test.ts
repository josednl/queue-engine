import assert from 'node:assert/strict'
import test from 'node:test'
import { PriorityQueue } from '../priority-queue'
import type { Job } from '../types'

function makeJob(overrides: Partial<Job> = {}): Job {
  return {
    id: overrides.id || 'test-id',
    payload: overrides.payload ?? {},
    priority: overrides.priority || 'normal',
    status: overrides.status || 'pending',
    attempts: overrides.attempts ?? 0,
    maxAttempts: overrides.maxAttempts ?? 3,
    createdAt: overrides.createdAt ?? Date.now(),
    updatedAt: overrides.updatedAt ?? Date.now(),
  }
}

test('PriorityQueue - enqueue and dequeue', () => {
  const queue = new PriorityQueue()
  const job1 = makeJob({ id: '1' })
  const job2 = makeJob({ id: '2' })

  queue.enqueue(job1)
  queue.enqueue(job2)

  assert.equal(queue.size, 2)
  assert.equal(queue.dequeue()?.id, '1')
  assert.equal(queue.dequeue()?.id, '2')
  assert.equal(queue.size, 0)
})

test('PriorityQueue - priority ordering', () => {
  const queue = new PriorityQueue()

  queue.enqueue(makeJob({ id: 'low', priority: 'low' }))
  queue.enqueue(makeJob({ id: 'critical', priority: 'critical' }))
  queue.enqueue(makeJob({ id: 'normal', priority: 'normal' }))
  queue.enqueue(makeJob({ id: 'high', priority: 'high' }))

  assert.equal(queue.dequeue()?.id, 'critical')
  assert.equal(queue.dequeue()?.id, 'high')
  assert.equal(queue.dequeue()?.id, 'normal')
  assert.equal(queue.dequeue()?.id, 'low')
})

test('PriorityQueue - isEmpty', () => {
  const queue = new PriorityQueue()
  assert.equal(queue.isEmpty, true)
  queue.enqueue(makeJob({ id: '1' }))
  assert.equal(queue.isEmpty, false)
})

test('PriorityQueue - remove', () => {
  const queue = new PriorityQueue()
  queue.enqueue(makeJob({ id: '1' }))
  queue.enqueue(makeJob({ id: '2' }))

  assert.equal(queue.remove('1'), true)
  assert.equal(queue.size, 1)
  assert.equal(queue.remove('nonexistent'), false)
})

test('PriorityQueue - clear', () => {
  const queue = new PriorityQueue()
  queue.enqueue(makeJob({ id: '1' }))
  queue.enqueue(makeJob({ id: '2' }))
  queue.clear()
  assert.equal(queue.size, 0)
})

test('PriorityQueue - toJSON / fromJSON', () => {
  const queue = new PriorityQueue()
  queue.enqueue(makeJob({ id: '1', priority: 'high' }))
  queue.enqueue(makeJob({ id: '2', priority: 'low' }))

  const json = queue.toJSON()
  assert.equal(json.length, 2)

  const restored = PriorityQueue.fromJSON(json)
  assert.equal(restored.size, 2)
  assert.equal(restored.dequeue()?.id, '1')
})

test('PriorityQueue - peek', () => {
  const queue = new PriorityQueue()
  assert.equal(queue.peek(), undefined)
  queue.enqueue(makeJob({ id: '1' }))
  assert.equal(queue.peek()?.id, '1')
  assert.equal(queue.size, 1)
})
