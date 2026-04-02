import { Job, JobPriority } from './types'

const PRIORITY_WEIGHT: Record<JobPriority, number> = {
  critical: 4,
  high: 3,
  normal: 2,
  low: 1,
}

export class PriorityQueue<T = unknown> {
  private items: Job<T>[] = []

  enqueue(job: Job<T>): void {
    const weight = PRIORITY_WEIGHT[job.priority]
    let inserted = false

    for (let i = 0; i < this.items.length; i++) {
      const existingWeight = PRIORITY_WEIGHT[this.items[i].priority]
      if (weight > existingWeight) {
        this.items.splice(i, 0, job)
        inserted = true
        break
      }
    }

    if (!inserted) {
      this.items.push(job)
    }
  }

  dequeue(): Job<T> | undefined {
    return this.items.shift()
  }

  peek(): Job<T> | undefined {
    return this.items[0]
  }

  get size(): number {
    return this.items.length
  }

  get isEmpty(): boolean {
    return this.items.length === 0
  }

  getAll(): Job<T>[] {
    return [...this.items]
  }

  remove(jobId: string): boolean {
    const index = this.items.findIndex(j => j.id === jobId)
    if (index !== -1) {
      this.items.splice(index, 1)
      return true
    }
    return false
  }

  clear(): void {
    this.items = []
  }

  toJSON(): Job<T>[] {
    return this.getAll()
  }

  static fromJSON<T = unknown>(data: Job<T>[]): PriorityQueue<T> {
    const queue = new PriorityQueue<T>()
    for (const job of data) {
      queue.enqueue(job)
    }
    return queue
  }
}
