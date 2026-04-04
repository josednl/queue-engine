import { Job, JobHandler, JobStatus } from './types'
import { PriorityQueue } from './priority-queue'

export class Worker<T = unknown, R = unknown> {
  private running = false
  private currentJob: Job<T> | null = null
  private activeJobs = 0
  private drainEmitted = false

  constructor(
    private id: string,
    private queue: PriorityQueue<T>,
    private handler: JobHandler<T, R>,
    private concurrency: number,
    private onJobStarted: (job: Job<T>) => void,
    private onJobCompleted: (job: Job<T>, result: R) => void,
    private onJobFailed: (job: Job<T>, error: Error) => void,
    private onDrain: () => void,
  ) {}

  start(): void {
    if (this.running) return
    this.running = true
    this.processLoop()
  }

  stop(): void {
    this.running = false
  }

  get isRunning(): boolean {
    return this.running
  }

  get activeJobCount(): number {
    return this.activeJobs
  }

  private async processLoop(): Promise<void> {
    while (this.running) {
      if (this.activeJobs >= this.concurrency) {
        await this.sleep(10)
        continue
      }

      const job = this.queue.dequeue()
      if (!job) {
        if (this.activeJobs === 0 && !this.drainEmitted) {
          // Prevent repeated drain events until a new job is processed
          this.drainEmitted = true
          this.onDrain()
        }
        await this.sleep(10)
        continue
      }

      this.drainEmitted = false
      this.processJob(job)
    }
  }

  private async processJob(job: Job<T>): Promise<void> {
    this.activeJobs++
    job.status = 'processing' as JobStatus
    job.startedAt = Date.now()
    job.attempts++
    job.updatedAt = Date.now()
    this.currentJob = job

    this.onJobStarted(job)

    try {
      const result = await this.handler(job)
      job.status = 'completed' as JobStatus
      job.completedAt = Date.now()
      job.updatedAt = Date.now()
      this.onJobCompleted(job, result)
    } catch (error) {
      const err = error instanceof Error ? error : new Error(String(error))
      job.error = err.message
      job.updatedAt = Date.now()

      if (job.attempts < job.maxAttempts) {
        job.status = 'pending' as JobStatus
        this.queue.enqueue(job)
      } else {
        job.status = 'failed' as JobStatus
        job.completedAt = Date.now()
        this.onJobFailed(job, err)
      }
    } finally {
      this.activeJobs--
      this.currentJob = null
    }
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
  }
}
