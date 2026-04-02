"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const strict_1 = __importDefault(require("node:assert/strict"));
const node_test_1 = __importDefault(require("node:test"));
const priority_queue_1 = require("../priority-queue");
function makeJob(overrides = {}) {
    return {
        id: overrides.id || 'test-id',
        payload: overrides.payload ?? {},
        priority: overrides.priority || 'normal',
        status: overrides.status || 'pending',
        attempts: overrides.attempts ?? 0,
        maxAttempts: overrides.maxAttempts ?? 3,
        createdAt: overrides.createdAt ?? Date.now(),
        updatedAt: overrides.updatedAt ?? Date.now(),
    };
}
(0, node_test_1.default)('PriorityQueue - enqueue and dequeue', () => {
    const queue = new priority_queue_1.PriorityQueue();
    const job1 = makeJob({ id: '1' });
    const job2 = makeJob({ id: '2' });
    queue.enqueue(job1);
    queue.enqueue(job2);
    strict_1.default.equal(queue.size, 2);
    strict_1.default.equal(queue.dequeue()?.id, '1');
    strict_1.default.equal(queue.dequeue()?.id, '2');
    strict_1.default.equal(queue.size, 0);
});
(0, node_test_1.default)('PriorityQueue - priority ordering', () => {
    const queue = new priority_queue_1.PriorityQueue();
    queue.enqueue(makeJob({ id: 'low', priority: 'low' }));
    queue.enqueue(makeJob({ id: 'critical', priority: 'critical' }));
    queue.enqueue(makeJob({ id: 'normal', priority: 'normal' }));
    queue.enqueue(makeJob({ id: 'high', priority: 'high' }));
    strict_1.default.equal(queue.dequeue()?.id, 'critical');
    strict_1.default.equal(queue.dequeue()?.id, 'high');
    strict_1.default.equal(queue.dequeue()?.id, 'normal');
    strict_1.default.equal(queue.dequeue()?.id, 'low');
});
(0, node_test_1.default)('PriorityQueue - isEmpty', () => {
    const queue = new priority_queue_1.PriorityQueue();
    strict_1.default.equal(queue.isEmpty, true);
    queue.enqueue(makeJob({ id: '1' }));
    strict_1.default.equal(queue.isEmpty, false);
});
(0, node_test_1.default)('PriorityQueue - remove', () => {
    const queue = new priority_queue_1.PriorityQueue();
    queue.enqueue(makeJob({ id: '1' }));
    queue.enqueue(makeJob({ id: '2' }));
    strict_1.default.equal(queue.remove('1'), true);
    strict_1.default.equal(queue.size, 1);
    strict_1.default.equal(queue.remove('nonexistent'), false);
});
(0, node_test_1.default)('PriorityQueue - clear', () => {
    const queue = new priority_queue_1.PriorityQueue();
    queue.enqueue(makeJob({ id: '1' }));
    queue.enqueue(makeJob({ id: '2' }));
    queue.clear();
    strict_1.default.equal(queue.size, 0);
});
(0, node_test_1.default)('PriorityQueue - toJSON / fromJSON', () => {
    const queue = new priority_queue_1.PriorityQueue();
    queue.enqueue(makeJob({ id: '1', priority: 'high' }));
    queue.enqueue(makeJob({ id: '2', priority: 'low' }));
    const json = queue.toJSON();
    strict_1.default.equal(json.length, 2);
    const restored = priority_queue_1.PriorityQueue.fromJSON(json);
    strict_1.default.equal(restored.size, 2);
    strict_1.default.equal(restored.dequeue()?.id, '1');
});
(0, node_test_1.default)('PriorityQueue - peek', () => {
    const queue = new priority_queue_1.PriorityQueue();
    strict_1.default.equal(queue.peek(), undefined);
    queue.enqueue(makeJob({ id: '1' }));
    strict_1.default.equal(queue.peek()?.id, '1');
    strict_1.default.equal(queue.size, 1);
});
//# sourceMappingURL=priority-queue.test.js.map