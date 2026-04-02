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
export interface QueueEngineEvents {
    onJobAdded?: (job: Job) => void;
    onJobStarted?: (job: Job) => void;
    onJobCompleted?: (job: Job, result: unknown) => void;
    onJobFailed?: (job: Job, error: Error) => void;
    onDrain?: () => void;
}
//# sourceMappingURL=types.d.ts.map