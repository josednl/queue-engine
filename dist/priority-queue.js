"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PriorityQueue = void 0;
const PRIORITY_WEIGHT = {
    critical: 4,
    high: 3,
    normal: 2,
    low: 1,
};
class PriorityQueue {
    items = [];
    enqueue(job) {
        const weight = PRIORITY_WEIGHT[job.priority];
        let inserted = false;
        for (let i = 0; i < this.items.length; i++) {
            const existingWeight = PRIORITY_WEIGHT[this.items[i].priority];
            if (weight > existingWeight) {
                this.items.splice(i, 0, job);
                inserted = true;
                break;
            }
        }
        if (!inserted) {
            this.items.push(job);
        }
    }
    dequeue() {
        return this.items.shift();
    }
    peek() {
        return this.items[0];
    }
    get size() {
        return this.items.length;
    }
    get isEmpty() {
        return this.items.length === 0;
    }
    getAll() {
        return [...this.items];
    }
    remove(jobId) {
        const index = this.items.findIndex(j => j.id === jobId);
        if (index !== -1) {
            this.items.splice(index, 1);
            return true;
        }
        return false;
    }
    clear() {
        this.items = [];
    }
    toJSON() {
        return this.getAll();
    }
    static fromJSON(data) {
        const queue = new PriorityQueue();
        for (const job of data) {
            queue.enqueue(job);
        }
        return queue;
    }
}
exports.PriorityQueue = PriorityQueue;
//# sourceMappingURL=priority-queue.js.map