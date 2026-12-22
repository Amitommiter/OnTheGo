import { applicationDefault, initializeApp } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import { practiceProblems } from '../lib/problems.ts'

const target = process.argv[2] || 'emulator'
let projectId
let credential

if (target === 'emulator') {
  projectId = 'demo-onthego'
  process.env.GCLOUD_PROJECT = projectId
  process.env.FIRESTORE_EMULATOR_HOST = '127.0.0.1:8080'
} else if (target === 'production') {
  projectId = 'onthego-64748'
  if (process.env.FIRESTORE_SEED_TARGET !== projectId) {
    throw new Error(`Production seeding is blocked. Set FIRESTORE_SEED_TARGET=${projectId} to confirm the target.`)
  }
  credential = applicationDefault()
} else {
  throw new Error('Choose either the emulator or production seed target.')
}

const app = initializeApp({ projectId, ...(credential ? { credential } : {}) })
const db = getFirestore(app)
const batch = db.batch()

for (const problem of practiceProblems) {
  batch.set(db.collection('problems').doc(problem.id), {
    ...problem,
    status: 'published',
  })
}

await batch.commit()
console.log(`Seeded ${practiceProblems.length} published questions into ${target} project ${projectId}.`)
await app.delete()
