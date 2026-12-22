'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { onAuthStateChanged, User } from 'firebase/auth'
import { useEffect, useMemo, useState } from 'react'
import { auth } from '../../lib/firebase'
import { getPublishedProblems, type PracticeProblem } from '../../lib/problem-repository'

const topics = ['All topics', 'Arrays', 'Strings', 'Hashing', 'Two Pointers', 'Sorting', 'Binary Search']

export default function ProblemsPage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [ready, setReady] = useState(false)
  const [problems, setProblems] = useState<PracticeProblem[]>([])
  const [problemLoadError, setProblemLoadError] = useState(false)
  const [problemsLoading, setProblemsLoading] = useState(true)
  const [topic, setTopic] = useState('All topics')
  const [difficulty, setDifficulty] = useState('All levels')
  const [query, setQuery] = useState('')

  useEffect(() => {
    let active = true
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (!currentUser) {
        router.replace('/signin?returnTo=workspace')
        return
      }
      const passwordProvider = currentUser.providerData.some((provider) => provider.providerId === 'password')
      if (passwordProvider && !currentUser.emailVerified) {
        router.replace('/signin?returnTo=workspace')
        return
      }
      setUser(currentUser)
      setReady(true)
      setProblemsLoading(true)
      setProblemLoadError(false)
      void getPublishedProblems()
        .then((items) => { if (active) setProblems(items) })
        .catch(() => { if (active) setProblemLoadError(true) })
        .finally(() => { if (active) setProblemsLoading(false) })
    })
    return () => { active = false; unsubscribe() }
  }, [router])

  const visibleProblems = useMemo(() => problems.filter((problem) => {
    const matchesTopic = topic === 'All topics' || problem.topic === topic
    const matchesDifficulty = difficulty === 'All levels' || problem.difficulty === difficulty
    const term = query.trim().toLowerCase()
    const matchesSearch = !term || `${problem.title} ${problem.topic} ${problem.summary}`.toLowerCase().includes(term)
    return matchesTopic && matchesDifficulty && matchesSearch
  }), [problems, topic, difficulty, query])

  if (!ready || !user) return <main className="workspace-loading" role="status">Loading your problem list…</main>

  return (
    <main className="problem-browser">
      <header className="problem-browser-header">
        <Link href="/workspace" className="practice-logo">OnTheGo</Link>
        <div className="browser-header-right">
          <span>{user.displayName || user.email}</span>
          <Link className="browser-back-link" href="/workspace">Back to practice</Link>
        </div>
      </header>
      <div className="problem-browser-layout">
        <aside className="topic-sidebar">
          <p className="browser-label">PRACTICE</p>
          <h1>Problem set</h1>
          <nav aria-label="Filter questions by topic">
            {topics.map((item) => {
              const count = item === 'All topics' ? problems.length : problems.filter((problem) => problem.topic === item).length
              return <button key={item} type="button" className={topic === item ? 'topic-filter selected' : 'topic-filter'} onClick={() => setTopic(item)} aria-pressed={topic === item}>
                <span>{item}</span><small>{count || '—'}</small>
              </button>
            })}
          </nav>
          <section className="streak-card" aria-label="Practice streak preview">
            <div className="streak-icon" aria-hidden="true">✳</div>
            <p className="streak-kicker">YOUR STREAK</p>
            <strong>4 days</strong>
            <span>Keep showing up to build your rhythm.</span>
            <small>Preview · tracking comes later</small>
          </section>
        </aside>
        <section className="problem-list-section" aria-label="Questions">
          <div className="problem-list-heading">
            <div><p className="browser-label">QUESTION LIBRARY</p><h2>{topic === 'All topics' ? 'Explore problems' : topic}</h2><p>Choose a question and work through it at your own pace.</p></div>
            <label className="difficulty-filter">Difficulty
              <select value={difficulty} onChange={(event) => setDifficulty(event.target.value)}>
                <option>All levels</option><option>Easy</option><option>Medium</option>
              </select>
            </label>
          </div>
          <label className="problem-search"><span aria-hidden="true">⌕</span><input type="search" placeholder="Search questions or topics" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
          <div className="problem-list-meta"><span>{visibleProblems.length} questions</span><span>Published question catalog</span></div>
          <div className="problem-card-list">
            {problemLoadError && <p className="problem-empty" role="alert">Could not load questions. Refresh the page to try again.</p>}
            {!problemLoadError && problemsLoading && <p className="problem-empty" role="status">Loading questions…</p>}
            {!problemLoadError && !problemsLoading && visibleProblems.map((problem, index) => <Link className="problem-browser-card" href={`/workspace?problem=${problem.id}`} key={problem.id}>
              <span className="problem-index">{String(index + 1).padStart(2, '0')}</span>
              <span className="problem-card-main"><strong>{problem.title}</strong><span>{problem.summary}</span><small>{problem.topic}</small></span>
              <span className={`difficulty-pill ${problem.difficulty.toLowerCase()}`}>{problem.difficulty}</span>
              <span className="problem-card-arrow" aria-hidden="true">↗</span>
            </Link>)}
            {!problemLoadError && !problemsLoading && visibleProblems.length === 0 && <p className="problem-empty">{problems.length === 0 ? 'There are no published questions yet.' : 'No questions match those filters. Try another topic or search.'}</p>}
          </div>
        </section>
      </div>
    </main>
  )
}
