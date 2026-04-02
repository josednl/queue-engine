export type JobStatus = 'pending' | 'processing' | 'completed' | 'failed';
export type JobPriority = 'low' | 'normal' | 'high' | 'critical';
export interface Job<T = unknown> {
    id: string;
    payload: T;
    priority: JobPriority;
    status: JobStatus;
    attempts: number;
    maxAttempts: number;
    createdAt: number;
    updatedAt: number;
    startedAt?: number;
    completedAt?: number;
    error?: string;
}
export type JobHandler<T = unknown, R = unknown> = (job: Job<T>) => Promise<R>;
export interface QueueEngineOptions {
    concurrency?: number;
    persistencePath?: string;
    autoStart?: boolean;
}
export interface QueueEngineEvents<T = unknown, R = unknown> {
    onJobAdded?: (job: Job<T>) => void;
    onJobStarted?: (job: Job<T>) => void;
    onJobCompleted?: (job: Job<T>, result: R) => void;
    onJobFailed?: (job: Job<T>, error: Error) => void;
    onDrain?: () => void;
}
//# sourceMappingURL=types.d.ts.map