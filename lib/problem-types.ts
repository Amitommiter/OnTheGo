export type PracticeProblem = {
  id: string
  title: string
  topic: string
  difficulty: 'Easy' | 'Medium'
  summary: string
  statement: string
  input: string
  output: string
  constraints: string[]
  examples: { input: string; output: string }[]
}
