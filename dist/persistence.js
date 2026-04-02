"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Persistence = void 0;
const fs_1 = require("fs");
class Persistence {
    filePath;
    saveTimer = null;
    constructor(filePath) {
        this.filePath = filePath;
    }
    async save(jobs) {
        const data = JSON.stringify(jobs, null, 2);
        await fs_1.promises.writeFile(this.filePath, data, 'utf-8');
    }
    async load() {
        try {
            const data = await fs_1.promises.readFile(this.filePath, 'utf-8');
            return JSON.parse(data);
        }
        catch {
            return [];
        }
    }
    scheduleSave(jobs, delay = 100) {
        if (this.saveTimer) {
            clearTimeout(this.saveTimer);
        }
        this.saveTimer = setTimeout(() => {
            this.save(jobs);
        }, delay);
    }
    async clear() {
        try {
            await fs_1.promises.unlink(this.filePath);
        }
        catch {
            // File doesn't exist, ignore
        }
    }
}
exports.Persistence = Persistence;
//# sourceMappingURL=persistence.js.map