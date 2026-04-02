import { QueueEngine, type Job } from '../dist/index.js'

async function main() {
  const engine = new QueueEngine<{ url: string }, { status: number }>(
    async (job: Job<{ url: string }>) => {
      console.log(`Fetching ${job.payload.url} (attempt ${job.attempts})`)

      if (Math.random() < 0.7) {
        throw new Error('Network error')
      }

      return { status: 200 }
    },
    { concurrency: 3, autoStart: true },
  )

  engine.on({
    onJobCompleted: (job, result) => {
      console.log(`[OK] ${job.payload.url} -> ${JSON.stringify(result)}`)
    },
    onJobFailed: (job, error) => {
      console.log(`[FAILED] ${job.payload.url} after ${job.attempts} attempts - ${error.message}`)
    },
  })

  await engine.init()

  engine.add({ url: 'https://api.example.com/users' }, 'high', 3)
  engine.add({ url: 'https://api.example.com/products' }, 'normal', 3)
  engine.add({ url: 'https://api.example.com/orders' }, 'normal', 3)

  await new Promise(r => setTimeout(r, 2000))
  await engine.shutdown()
}

main().catch(console.error)
