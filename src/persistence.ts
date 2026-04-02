import { promises as fs } from 'fs'
import { Job } from './types'

export class Persistence {
  private filePath: string
  private saveTimer: NodeJS.Timeout | null = null

  constructor(filePath: string) {
    this.filePath = filePath
  }

  async save(jobs: Job[]): Promise<void> {
    const data = JSON.stringify(jobs, null, 2)
    await fs.writeFile(this.filePath, data, 'utf-8')
  }

  async load(): Promise<Job[]> {
    try {
      const data = await fs.readFile(this.filePath, 'utf-8')
      return JSON.parse(data)
    } catch {
      return []
    }
  }

  scheduleSave(jobs: Job[], delay = 100): void {
    if (this.saveTimer) {
      clearTimeout(this.saveTimer)
    }
    this.saveTimer = setTimeout(() => {
      this.save(jobs)
    }, delay)
  }

  async clear(): Promise<void> {
    try {
      await fs.unlink(this.filePath)
    } catch {
      // File doesn't exist, ignore
    }
  }
}
