import { Job, JobHandler } from './types';
import { PriorityQueue } from './priority-queue';
export declare class Worker<T = unknown, R = unknown> {
    private id;
    private queue;
    private handler;
    private concurrency;
    private onJobStarted;
    private onJobCompleted;
    private onJobFailed;
    private onDrain;
    private running;
    private currentJob;
    private activeJobs;
    private drainEmitted;
    constructor(id: string, queue: PriorityQueue<T>, handler: JobHandler<T, R>, concurrency: number, onJobStarted: (job: Job<T>) => void, onJobCompleted: (job: Job<T>, result: R) => void, onJobFailed: (job: Job<T>, error: Error) => void, onDrain: () => void);
    start(): void;
    stop(): void;
    get isRunning(): boolean;
    get activeJobCount(): number;
    private processLoop;
    private processJob;
    private sleep;
}
//# sourceMappingURL=worker.d.ts.map