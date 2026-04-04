import { randomUUID } from 'crypto'
import { Job, JobHandler, JobPriority, JobStatus, QueueEngineEvents, QueueEngineOptions } from './types'
import { PriorityQueue } from './priority-queue'
import { Worker } from './worker'
import { Persistence } from './persistence'

const DEFAULT_OPTIONS: Required<QueueEngineOptions> = {
  concurrency: 3,
  persistencePath: '',
  autoStart: true,
}

export class QueueEngine<TPayload = unknown, TResult = unknown> {
  private queue: PriorityQueue<TPayload>
  private worker: Worker<TPayload, TResult>
  private persistence: Persistence | null = null
  private options: Required<QueueEngineOptions>
  private events: QueueEngineEvents<TPayload, TResult>
  private completedJobs: Job<TPayload>[] = []
  private failedJobs: Job<TPayload>[] = []

  constructor(handler: JobHandler<TPayload, TResult>, options: QueueEngineOptions = {}) {
    this.options = { ...DEFAULT_OPTIONS, ...options }
    this.events = {}
    this.queue = new PriorityQueue<TPayload>()

    this.persistence = this.options.persistencePath
      ? new Persistence(this.options.persistencePath)
      : null

    this.worker = new Worker<TPayload, TResult>(
      'main-worker',
      this.queue,
      handler,
      this.options.concurrency,
      (job) => {
        this.events.onJobStarted?.(job)
        this.persist()
      },
      (job, result) => {
        this.completedJobs.push(job)
        this.events.onJobCompleted?.(job, result)
        this.persist()
      },
      (job, error) => {
        this.failedJobs.push(job)
        this.events.onJobFailed?.(job, error)
        this.persist()
      },
      () => {
        this.events.onDrain?.()
      },
    )
  }

  async init(): Promise<void> {
    if (this.persistence) {
      const savedJobs = await this.persistence.load()
      for (const job of savedJobs) {
        if (job.status === 'pending' || job.status === 'processing') {
          // Reset interrupted jobs to ensure clean retry on restart
          job.status = 'pending' as JobStatus
          job.attempts = 0
          this.queue.enqueue(job as Job<TPayload>)
        } else {
          if (job.status === 'completed') {
            this.completedJobs.push(job as Job<TPayload>)
          } else {
            this.failedJobs.push(job as Job<TPayload>)
          }
        }
      }
    }

    if (this.options.autoStart) {
      this.start()
    }
  }

  add(payload: TPayload, priority: JobPriority = 'normal', maxAttempts = 3): Job<TPayload> {
    const job: Job<TPayload> = {
      id: randomUUID(),
      payload,
      priority,
      status: 'pending' as JobStatus,
      attempts: 0,
      maxAttempts,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }

    this.queue.enqueue(job)
    this.events.onJobAdded?.(job)
    this.persist()

    return job
  }

  start(): void {
    this.worker.start()
  }

  stop(): void {
    this.worker.stop()
  }

  async getJob(jobId: string): Promise<Job<TPayload> | undefined> {
    const pending = this.queue.getAll().find(j => j.id === jobId)
    if (pending) return pending

    const completed = this.completedJobs.find(j => j.id === jobId)
    if (completed) return completed

    const failed = this.failedJobs.find(j => j.id === jobId)
    return failed
  }

  get pendingJobs(): Job<TPayload>[] {
    return this.queue.getAll() as Job<TPayload>[]
  }

  get completedJobsList(): Job<TPayload>[] {
    return [...this.completedJobs]
  }

  get failedJobsList(): Job<TPayload>[] {
    return [...this.failedJobs]
  }

  get queueSize(): number {
    return this.queue.size
  }

  get isActive(): boolean {
    return this.worker.isRunning
  }

  on(events: QueueEngineEvents<TPayload, TResult>): void {
    this.events = { ...this.events, ...events }
  }

  private persist(): void {
    if (!this.persistence) return

    const allJobs = [
      ...this.queue.getAll(),
      ...this.completedJobs,
      ...this.failedJobs,
    ]
    this.persistence.scheduleSave(allJobs)
  }

  async shutdown(): Promise<void> {
    this.stop()
    if (this.persistence) {
      const allJobs = [
        ...this.queue.getAll(),
        ...this.completedJobs,
        ...this.failedJobs,
      ]
      await this.persistence.save(allJobs)
    }
  }

  clear(): void {
    this.queue.clear()
    this.completedJobs = []
    this.failedJobs = []
    this.persist()
  }
}
