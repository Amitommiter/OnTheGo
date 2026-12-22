import type { PracticeProblem } from './problem-types'

export type { PracticeProblem } from './problem-types'

// Sample content for the local Firestore emulator seed script.
export const practiceProblems: PracticeProblem[] = [
  {
    id: 'pair-sum', title: 'Find the pair', topic: 'Arrays', difficulty: 'Easy',
    summary: 'Find two values whose sum matches a target.',
    statement: 'Given an array of integers and a target value, find two different positions whose values add up to the target. If multiple pairs work, print any valid pair. A solution is guaranteed to exist.',
    input: 'The first line contains N and X. The second line contains N integers A₁, A₂, …, Aₙ.',
    output: 'Print two different 1-based indices i and j such that Aᵢ + Aⱼ = X.',
    constraints: ['2 ≤ N ≤ 200,000', '−1,000,000,000 ≤ Aᵢ, X ≤ 1,000,000,000', 'At least one valid pair exists.'],
    examples: [
      { input: '5 9\n2 7 11 15 3', output: '1 2' },
      { input: '6 13\n1 4 6 7 9 12', output: '2 5' },
      { input: '4 12\n-4 5 7 16', output: '1 4' },
    ],
  },
  {
    id: 'largest-value', title: 'Largest value', topic: 'Arrays', difficulty: 'Easy',
    summary: 'Return the largest number in a list.',
    statement: 'Given N integers, find and print the largest value in the array.',
    input: 'The first line contains N. The second line contains N integers.',
    output: 'Print one integer: the largest value in the array.',
    constraints: ['1 ≤ N ≤ 100,000', '−10⁹ ≤ Aᵢ ≤ 10⁹'],
    examples: [{ input: '5\n-3 8 2 8 1', output: '8' }, { input: '4\n-9 -2 -15 -4', output: '-2' }],
  },
  {
    id: 'reverse-words', title: 'Reverse a string', topic: 'Strings', difficulty: 'Easy',
    summary: 'Print a string in reverse order.',
    statement: 'Given a string S, print its characters in reverse order.',
    input: 'One line containing a string S made of English letters.',
    output: 'Print the reversed string.',
    constraints: ['1 ≤ |S| ≤ 100,000', 'S contains only lowercase English letters.'],
    examples: [{ input: 'onthego', output: 'og ehtno'.replaceAll(' ', '') }, { input: 'level', output: 'level' }],
  },
  {
    id: 'count-target', title: 'Count the target', topic: 'Hashing', difficulty: 'Medium',
    summary: 'Count how many times a target appears.',
    statement: 'Given an array and a value X, count the number of array elements equal to X.',
    input: 'The first line contains N and X. The second line contains N integers.',
    output: 'Print the number of times X occurs in the array.',
    constraints: ['1 ≤ N ≤ 200,000', '−10⁹ ≤ Aᵢ, X ≤ 10⁹'],
    examples: [{ input: '7 4\n4 1 4 2 4 8 3', output: '3' }, { input: '5 0\n1 2 3 4 5', output: '0' }],
  },
  {
    id: 'lower-bound', title: 'First not less', topic: 'Binary Search', difficulty: 'Medium',
    summary: 'Find the first value that is at least X.',
    statement: 'You are given a sorted array and a value X. Print the 1-based position of the first array value that is greater than or equal to X. If no such value exists, print -1.',
    input: 'The first line contains N and X. The second line contains N sorted integers.',
    output: 'Print the required 1-based position, or -1 if no value qualifies.',
    constraints: ['1 ≤ N ≤ 200,000', '−10⁹ ≤ Aᵢ, X ≤ 10⁹', 'Aᵢ ≤ Aᵢ₊₁ for every valid i.'],
    examples: [{ input: '5 6\n1 3 6 8 10', output: '3' }, { input: '4 12\n1 4 7 9', output: '-1' }],
  },
  {
    id: 'unique-count', title: 'Count unique values', topic: 'Sorting', difficulty: 'Medium',
    summary: 'Count distinct values in an array.',
    statement: 'Given an array of integers, determine how many distinct values it contains.',
    input: 'The first line contains N. The second line contains N integers.',
    output: 'Print the number of distinct values.',
    constraints: ['1 ≤ N ≤ 200,000', '−10⁹ ≤ Aᵢ ≤ 10⁹'],
    examples: [{ input: '6\n2 2 4 1 4 5', output: '4' }, { input: '3\n7 7 7', output: '1' }],
  },
]
