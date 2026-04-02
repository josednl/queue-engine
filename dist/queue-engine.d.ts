import { Job, JobHandler, JobPriority, QueueEngineEvents, QueueEngineOptions } from './types';
export declare class QueueEngine<TPayload = unknown, TResult = unknown> {
    private queue;
    private worker;
    private persistence;
    private options;
    private events;
    private completedJobs;
    private failedJobs;
    constructor(handler: JobHandler<TPayload, TResult>, options?: QueueEngineOptions);
    init(): Promise<void>;
    add(payload: TPayload, priority?: JobPriority, maxAttempts?: number): Job<TPayload>;
    start(): void;
    stop(): void;
    getJob(jobId: string): Promise<Job<TPayload> | undefined>;
    get pendingJobs(): Job<TPayload>[];
    get completedJobsList(): Job<TPayload>[];
    get failedJobsList(): Job<TPayload>[];
    get queueSize(): number;
    get isActive(): boolean;
    on(events: QueueEngineEvents<TPayload, TResult>): void;
    private persist;
    shutdown(): Promise<void>;
    clear(): void;
}
//# sourceMappingURL=queue-engine.d.ts.map