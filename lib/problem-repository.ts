import { collection, getDocs, query, where } from 'firebase/firestore'
import { db } from './firebase'
import type { PracticeProblem } from './problem-types'
export type { PracticeProblem } from './problem-types'

const CACHE_TTL_MS = 5 * 60 * 1000
let cache: { expiresAt: number; problems: PracticeProblem[] } | undefined
let pendingRequest: Promise<PracticeProblem[]> | undefined

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function readProblem(id: string, value: unknown): PracticeProblem {
  if (!isRecord(value)) throw new Error(`Question ${id} has invalid data.`)
  const { title, topic, difficulty, summary, statement, input, output, constraints, examples } = value

  const validExamples = Array.isArray(examples) && examples.every((example) =>
    isRecord(example) && typeof example.input === 'string' && typeof example.output === 'string',
  )

  if (
    typeof title !== 'string' || typeof topic !== 'string' ||
    (difficulty !== 'Easy' && difficulty !== 'Medium') ||
    typeof summary !== 'string' || typeof statement !== 'string' ||
    typeof input !== 'string' || typeof output !== 'string' ||
    !Array.isArray(constraints) || !constraints.every((item) => typeof item === 'string') ||
    !validExamples
  ) {
    throw new Error(`Question ${id} is missing required fields.`)
  }

  return {
    id,
    title,
    topic,
    difficulty,
    summary,
    statement,
    input,
    output,
    constraints: constraints as string[],
    examples: examples as { input: string; output: string }[],
  }
}

/** Fetch the published catalog once, then reuse it for client-side navigation. */
export function getPublishedProblems(): Promise<PracticeProblem[]> {
  if (cache && cache.expiresAt > Date.now()) return Promise.resolve(cache.problems)
  if (pendingRequest) return pendingRequest

  const request = getDocs(query(collection(db, 'problems'), where('status', '==', 'published')))
    .then((snapshot) => {
      const problems = snapshot.docs
        .map((document) => readProblem(document.id, document.data()))
        .sort((left, right) => left.title.localeCompare(right.title))

      cache = { problems, expiresAt: Date.now() + CACHE_TTL_MS }
      return problems
    })
    .finally(() => {
      if (pendingRequest === request) pendingRequest = undefined
    })

  pendingRequest = request
  return request
}
