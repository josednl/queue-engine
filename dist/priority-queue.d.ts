import { Job } from './types';
export declare class PriorityQueue<T = unknown> {
    private items;
    enqueue(job: Job<T>): void;
    dequeue(): Job<T> | undefined;
    peek(): Job<T> | undefined;
    get size(): number;
    get isEmpty(): boolean;
    getAll(): Job<T>[];
    remove(jobId: string): boolean;
    clear(): void;
    toJSON(): Job<T>[];
    static fromJSON<T = unknown>(data: Job<T>[]): PriorityQueue<T>;
}
//# sourceMappingURL=priority-queue.d.ts.map