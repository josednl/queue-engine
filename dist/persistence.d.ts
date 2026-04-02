import { Job } from './types';
export declare class Persistence {
    private filePath;
    private saveTimer;
    constructor(filePath: string);
    save(jobs: Job[]): Promise<void>;
    load(): Promise<Job[]>;
    scheduleSave(jobs: Job[], delay?: number): void;
    clear(): Promise<void>;
}
//# sourceMappingURL=persistence.d.ts.map