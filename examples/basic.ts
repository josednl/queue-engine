import { QueueEngine, type Job } from '../dist/index.js'

async function main() {
  const engine = new QueueEngine<string, string>(
    async (job: Job<string>) => {
      console.log(`Processing: ${job.payload}`)
      await new Promise(r => setTimeout(r, 100))
      return `done: ${job.payload}`
    },
    { concurrency: 2, autoStart: true },
  )

  engine.on({
    onJobAdded: (job) => console.log(`[ADDED] ${job.id} - ${job.payload}`),
    onJobStarted: (job) => console.log(`[STARTED] ${job.id}`),
    onJobCompleted: (job, result) => console.log(`[COMPLETED] ${job.id} -> ${result}`),
    onJobFailed: (job, error) => console.log(`[FAILED] ${job.id} - ${error.message}`),
    onDrain: () => console.log('[DRAIN] Queue is empty'),
  })

  await engine.init()

  engine.add('send welcome email', 'high')
  engine.add('generate monthly report', 'normal')
  engine.add('cleanup temp files', 'low')
  engine.add('process payment', 'critical')

  await new Promise(r => setTimeout(r, 1000))
  await engine.shutdown()
}

main().catch(console.error)
