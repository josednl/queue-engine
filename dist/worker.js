"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Worker = void 0;
class Worker {
    id;
    queue;
    handler;
    concurrency;
    onJobStarted;
    onJobCompleted;
    onJobFailed;
    onDrain;
    running = false;
    currentJob = null;
    activeJobs = 0;
    drainEmitted = false;
    constructor(id, queue, handler, concurrency, onJobStarted, onJobCompleted, onJobFailed, onDrain) {
        this.id = id;
        this.queue = queue;
        this.handler = handler;
        this.concurrency = concurrency;
        this.onJobStarted = onJobStarted;
        this.onJobCompleted = onJobCompleted;
        this.onJobFailed = onJobFailed;
        this.onDrain = onDrain;
    }
    start() {
        if (this.running)
            return;
        this.running = true;
        this.processLoop();
    }
    stop() {
        this.running = false;
    }
    get isRunning() {
        return this.running;
    }
    get activeJobCount() {
        return this.activeJobs;
    }
    async processLoop() {
        while (this.running) {
            if (this.activeJobs >= this.concurrency) {
                await this.sleep(10);
                continue;
            }
            const job = this.queue.dequeue();
            if (!job) {
                if (this.activeJobs === 0 && !this.drainEmitted) {
                    this.drainEmitted = true;
                    this.onDrain();
                }
                await this.sleep(10);
                continue;
            }
            this.drainEmitted = false;
            this.processJob(job);
        }
    }
    async processJob(job) {
        this.activeJobs++;
        job.status = 'processing';
        job.startedAt = Date.now();
        job.attempts++;
        job.updatedAt = Date.now();
        this.currentJob = job;
        this.onJobStarted(job);
        try {
            const result = await this.handler(job);
            job.status = 'completed';
            job.completedAt = Date.now();
            job.updatedAt = Date.now();
            this.onJobCompleted(job, result);
        }
        catch (error) {
            const err = error instanceof Error ? error : new Error(String(error));
            job.error = err.message;
            job.updatedAt = Date.now();
            if (job.attempts < job.maxAttempts) {
                job.status = 'pending';
                this.queue.enqueue(job);
            }
            else {
                job.status = 'failed';
                job.completedAt = Date.now();
                this.onJobFailed(job, err);
            }
        }
        finally {
            this.activeJobs--;
            this.currentJob = null;
        }
    }
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}
exports.Worker = Worker;
//# sourceMappingURL=worker.js.map