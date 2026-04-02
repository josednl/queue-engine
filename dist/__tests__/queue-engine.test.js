"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const strict_1 = __importDefault(require("node:assert/strict"));
const node_test_1 = __importDefault(require("node:test"));
const queue_engine_1 = require("../queue-engine");
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}
(0, node_test_1.default)('QueueEngine - basic add and process', async () => {
    const results = [];
    const engine = new queue_engine_1.QueueEngine(async (job) => {
        results.push(job.payload);
        return job.payload * 2;
    }, { autoStart: true, concurrency: 1 });
    await engine.init();
    engine.add(10);
    engine.add(20);
    engine.add(30);
    await sleep(100);
    strict_1.default.equal(results.length, 3);
    strict_1.default.deepEqual(results.sort((a, b) => a - b), [10, 20, 30]);
    await engine.shutdown();
});
(0, node_test_1.default)('QueueEngine - priority processing order', async () => {
    const order = [];
    const engine = new queue_engine_1.QueueEngine(async (job) => {
        order.push(job.payload);
    }, { autoStart: false, concurrency: 1 });
    await engine.init();
    engine.add('low', 'low');
    engine.add('critical', 'critical');
    engine.add('normal', 'normal');
    engine.add('high', 'high');
    engine.start();
    await sleep(100);
    strict_1.default.deepEqual(order, ['critical', 'high', 'normal', 'low']);
    await engine.shutdown();
});
(0, node_test_1.default)('QueueEngine - retry on failure', async () => {
    let attempts = 0;
    const engine = new queue_engine_1.QueueEngine(async () => {
        attempts++;
        throw new Error('fail');
    }, { autoStart: true, concurrency: 1 });
    const failed = [];
    engine.on({
        onJobFailed: (job) => failed.push(job),
    });
    await engine.init();
    engine.add(null, 'normal', 3);
    await sleep(200);
    strict_1.default.equal(attempts, 3);
    strict_1.default.equal(failed.length, 1);
    strict_1.default.equal(failed[0].status, 'failed');
    await engine.shutdown();
});
(0, node_test_1.default)('QueueEngine - events', async () => {
    const events = [];
    const engine = new queue_engine_1.QueueEngine(async (job) => job.payload, { autoStart: true, concurrency: 1 });
    engine.on({
        onJobAdded: () => events.push('added'),
        onJobStarted: () => events.push('started'),
        onJobCompleted: () => events.push('completed'),
    });
    await engine.init();
    engine.add(42);
    await sleep(100);
    strict_1.default.ok(events.includes('added'));
    strict_1.default.ok(events.includes('started'));
    strict_1.default.ok(events.includes('completed'));
    await engine.shutdown();
});
(0, node_test_1.default)('QueueEngine - queue size', async () => {
    const engine = new queue_engine_1.QueueEngine(async (job) => job.payload, { autoStart: false, concurrency: 1 });
    await engine.init();
    engine.add(1);
    engine.add(2);
    engine.add(3);
    strict_1.default.equal(engine.queueSize, 3);
    await engine.shutdown();
});
//# sourceMappingURL=queue-engine.test.js.map