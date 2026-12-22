'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { onAuthStateChanged, signOut, User } from 'firebase/auth'
import { useEffect, useRef, useState } from 'react'
import { auth } from '../../lib/firebase'
import { getPublishedProblems, type PracticeProblem } from '../../lib/problem-repository'

const starterCode = {
  cpp: '#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    // Write your solution here\n    return 0;\n}',
  java: 'import java.util.*;\n\nclass Main {\n    public static void main(String[] args) {\n        // Write your solution here\n    }\n}',
  python: 'def find_pair(nums, target):\n    # Write your solution here\n    pass\n\n# Try your function below',
}

export default function WorkspacePage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [ready, setReady] = useState(false)
  const [problems, setProblems] = useState<PracticeProblem[]>([])
  const [problemId, setProblemId] = useState<string | null>(null)
  const [problemsLoading, setProblemsLoading] = useState(true)
  const [problemLoadError, setProblemLoadError] = useState(false)
  const [split, setSplit] = useState(48)
  const [showHint, setShowHint] = useState(false)
  const [language, setLanguage] = useState<keyof typeof starterCode>('cpp')
  const [code, setCode] = useState(starterCode.cpp)
  const [aiIconSpinning, setAiIconSpinning] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [photoLoadFailed, setPhotoLoadFailed] = useState(false)
  const profileMenu = useRef<HTMLDivElement>(null)
  const problem = problems.find((item) => item.id === problemId)

  function changeLanguage(nextLanguage: keyof typeof starterCode) {
    setLanguage(nextLanguage)
    setCode(starterCode[nextLanguage])
  }

  function resizeSplit(clientX: number, divider: HTMLElement) {
    const bounds = divider.parentElement?.getBoundingClientRect()
    if (!bounds) return
    setSplit(Math.min(68, Math.max(32, ((clientX - bounds.left) / bounds.width) * 100)))
  }

  useEffect(() => {
    let active = true
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (!currentUser) {
        router.replace('/signin?returnTo=workspace')
        return
      }
      const hasPasswordProvider = currentUser.providerData.some((provider) => provider.providerId === 'password')
      if (hasPasswordProvider && !currentUser.emailVerified) {
        router.replace('/signin?returnTo=workspace')
        return
      }
      setUser(currentUser)
      setReady(true)
      setProblemLoadError(false)
      const requestedId = new URLSearchParams(window.location.search).get('problem')
      setProblemsLoading(true)
      void getPublishedProblems()
        .then((items) => {
          if (!active) return
          setProblems(items)
          if (requestedId) setProblemId(requestedId)
          else if (items.length > 0) setProblemId(items[0].id)
        })
        .catch(() => { if (active) setProblemLoadError(true) })
        .finally(() => { if (active) setProblemsLoading(false) })
    })
    return () => { active = false; unsubscribe() }
  }, [router])

  useEffect(() => setPhotoLoadFailed(false), [user?.photoURL])

  useEffect(() => {
    if (!aiIconSpinning) return
    const timer = window.setTimeout(() => setAiIconSpinning(false), 1200)
    return () => window.clearTimeout(timer)
  }, [aiIconSpinning])

  useEffect(() => {
    function closeOnOutsideClick(event: PointerEvent) {
      if (profileMenu.current && !profileMenu.current.contains(event.target as Node)) setProfileOpen(false)
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') setProfileOpen(false)
    }
    document.addEventListener('pointerdown', closeOnOutsideClick)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [])

  if (!ready || !user || problemsLoading) return <main className="workspace-loading" role="status">Loading your practice workspace…</main>
  if (problemLoadError) return <main className="workspace-loading" role="alert">Could not load the question. Refresh the page to try again.</main>
  if (!problem) return <main className="workspace-loading" role="alert">This question is unavailable. <Link href="/problems">Browse published questions</Link></main>

  return (
    <main className="practice-page">
      <header className="practice-header">
        <span className="practice-logo">OnTheGo</span>
        <Link className="practice-problems-link" href="/problems">Problems</Link>
        <div className="profile-menu-wrap" ref={profileMenu}>
          <button className="profile-trigger" type="button" aria-label="Open profile menu" aria-haspopup="menu" aria-expanded={profileOpen} onClick={() => setProfileOpen((open) => !open)}>
            {user.photoURL && !photoLoadFailed ? <img src={user.photoURL} alt="" onError={() => setPhotoLoadFailed(true)} /> : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 12a4.2 4.2 0 1 0 0-8.4 4.2 4.2 0 0 0 0 8.4Zm0 2c-4.1 0-7.5 2.2-7.5 5v1.4h15V19c0-2.8-3.4-5-7.5-5Z" /></svg>}
          </button>
          {profileOpen && <div className="profile-menu" role="menu">
            <div className="profile-menu-identity"><strong>{user.displayName || 'OnTheGo learner'}</strong><span>{user.email}</span></div>
            <button className="profile-menu-signout" type="button" role="menuitem" onClick={async () => { await signOut(auth); router.replace('/signin') }}>Sign out</button>
          </div>}
        </div>
      </header>
      <div className="practice-layout" style={{ '--split-ratio': `${split}%` } as React.CSSProperties}>
        <article className="practice-problem">
          <Link className="practice-back" href="/">← Home</Link>
          <p className="problem-kicker">{problem.topic.toUpperCase()} <span>·</span> {problem.difficulty.toUpperCase()}</p>
          <h1>{problem.title}</h1>
          <p className="problem-lead">{problem.statement}</p>
          <h2>Input</h2>
          <p>{problem.input}</p>
          <h2>Output</h2>
          <p>{problem.output}</p>
          <h2>Constraints</h2>
          <ul className="problem-constraints">
            {problem.constraints.map((constraint) => <li key={constraint}><code>{constraint}</code></li>)}
          </ul>
          <h2>Examples</h2>
          <div className="problem-samples">
            {problem.examples.map((example, index) => <section className="sample-card" key={`${problem.id}-${index}`}><h3>Example {index + 1}</h3><div><span>Input</span><pre><code>{example.input}</code></pre></div><div><span>Output</span><pre><code>{example.output}</code></pre></div></section>)}
          </div>
          <div className="practice-hint-control">
            <button type="button" aria-expanded={showHint} onClick={() => setShowHint((visible) => !visible)}>{showHint ? 'Hide hint' : 'Show hint'}</button>
            {showHint && <aside className="practice-hint"><strong>Hint</strong><br />As you scan the array, what value would complete the target sum?</aside>}
          </div>
        </article>
        <div
          className="practice-divider"
          role="separator"
          aria-label="Resize question and code panels"
          aria-orientation="vertical"
          aria-valuemin={32}
          aria-valuemax={68}
          aria-valuenow={Math.round(split)}
          tabIndex={0}
          onPointerDown={(event) => {
            event.preventDefault()
            event.currentTarget.setPointerCapture(event.pointerId)
            resizeSplit(event.clientX, event.currentTarget)
          }}
          onPointerMove={(event) => {
            if (event.currentTarget.hasPointerCapture(event.pointerId)) resizeSplit(event.clientX, event.currentTarget)
          }}
          onKeyDown={(event) => {
            if (event.key === 'ArrowLeft') { event.preventDefault(); setSplit((value) => Math.max(32, value - 2)) }
            if (event.key === 'ArrowRight') { event.preventDefault(); setSplit((value) => Math.min(68, value + 2)) }
          }}
        ><span /></div>
        <section className="practice-editor" aria-label={`${language.toUpperCase()} solution editor`}>
          <div className="practice-editor-head">
            <label htmlFor="language-select">Language</label>
            <select id="language-select" value={language} onChange={(event) => changeLanguage(event.target.value as keyof typeof starterCode)}>
              <option value="cpp">C++</option><option value="java">Java</option><option value="python">Python</option>
            </select>
            <span className="practice-filename">solution.{language === 'cpp' ? 'cpp' : language === 'java' ? 'java' : 'py'}</span>
            {/* TODO: Connect this control to AI-generated partial hints after the backend is ready. */}
            <button className={`editor-ai-hint-button ${aiIconSpinning ? 'is-spinning' : ''}`} type="button" aria-label="AI hint, preview animation only" title="AI hint · Backend coming later" onClick={() => setAiIconSpinning(true)}><span aria-hidden="true">✳</span></button>
          </div>
          <label className="sr-only" htmlFor="solution-code">Write your {language} solution</label>
          <textarea id="solution-code" spellCheck={false} value={code} onChange={(event) => setCode(event.target.value)} />
          <div className="practice-editor-foot"><span>Draft stays in this browser for now</span><button type="button" disabled title="Code execution is coming in a later step">Run code · Coming soon</button></div>
        </section>
      </div>
    </main>
  )
}
