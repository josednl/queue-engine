"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.QueueEngine = void 0;
const crypto_1 = require("crypto");
const priority_queue_1 = require("./priority-queue");
const worker_1 = require("./worker");
const persistence_1 = require("./persistence");
const DEFAULT_OPTIONS = {
    concurrency: 3,
    persistencePath: '',
    autoStart: true,
};
class QueueEngine {
    queue;
    worker;
    persistence = null;
    options;
    events;
    completedJobs = [];
    failedJobs = [];
    constructor(handler, options = {}) {
        this.options = { ...DEFAULT_OPTIONS, ...options };
        this.events = {};
        this.queue = new priority_queue_1.PriorityQueue();
        this.persistence = this.options.persistencePath
            ? new persistence_1.Persistence(this.options.persistencePath)
            : null;
        this.worker = new worker_1.Worker('main-worker', this.queue, handler, this.options.concurrency, (job) => {
            this.events.onJobStarted?.(job);
            this.persist();
        }, (job, result) => {
            this.completedJobs.push(job);
            this.events.onJobCompleted?.(job, result);
            this.persist();
        }, (job, error) => {
            this.failedJobs.push(job);
            this.events.onJobFailed?.(job, error);
            this.persist();
        }, () => {
            this.events.onDrain?.();
        });
    }
    async init() {
        if (this.persistence) {
            const savedJobs = await this.persistence.load();
            for (const job of savedJobs) {
                if (job.status === 'pending' || job.status === 'processing') {
                    job.status = 'pending';
                    job.attempts = 0;
                    this.queue.enqueue(job);
                }
                else {
                    if (job.status === 'completed') {
                        this.completedJobs.push(job);
                    }
                    else {
                        this.failedJobs.push(job);
                    }
                }
            }
        }
        if (this.options.autoStart) {
            this.start();
        }
    }
    add(payload, priority = 'normal', maxAttempts = 3) {
        const job = {
            id: (0, crypto_1.randomUUID)(),
            payload,
            priority,
            status: 'pending',
            attempts: 0,
            maxAttempts,
            createdAt: Date.now(),
            updatedAt: Date.now(),
        };
        this.queue.enqueue(job);
        this.events.onJobAdded?.(job);
        this.persist();
        return job;
    }
    start() {
        this.worker.start();
    }
    stop() {
        this.worker.stop();
    }
    async getJob(jobId) {
        const pending = this.queue.getAll().find(j => j.id === jobId);
        if (pending)
            return pending;
        const completed = this.completedJobs.find(j => j.id === jobId);
        if (completed)
            return completed;
        const failed = this.failedJobs.find(j => j.id === jobId);
        return failed;
    }
    get pendingJobs() {
        return this.queue.getAll();
    }
    get completedJobsList() {
        return [...this.completedJobs];
    }
    get failedJobsList() {
        return [...this.failedJobs];
    }
    get queueSize() {
        return this.queue.size;
    }
    get isActive() {
        return this.worker.isRunning;
    }
    on(events) {
        this.events = { ...this.events, ...events };
    }
    persist() {
        if (!this.persistence)
            return;
        const allJobs = [
            ...this.queue.getAll(),
            ...this.completedJobs,
            ...this.failedJobs,
        ];
        this.persistence.scheduleSave(allJobs);
    }
    async shutdown() {
        this.stop();
        if (this.persistence) {
            const allJobs = [
                ...this.queue.getAll(),
                ...this.completedJobs,
                ...this.failedJobs,
            ];
            await this.persistence.save(allJobs);
        }
    }
    clear() {
        this.queue.clear();
        this.completedJobs = [];
        this.failedJobs = [];
        this.persist();
    }
}
exports.QueueEngine = QueueEngine;
//# sourceMappingURL=queue-engine.js.map