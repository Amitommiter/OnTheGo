'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { onAuthStateChanged, User } from 'firebase/auth'
import { auth } from '../lib/firebase'

const terminalCode = [
  '#include <stdio.h>',
  '// Steve Jobs',
  'int main(void) {',
  '  // Your work is going to fill a large',
  '  // part of your life, and the only way',
  '  // to be truly satisfied is to do what',
  '  // you believe is great work. And the',
  '  // only way to do great work is to love',
  '  // what you do.',
  '  return 0;',
]

export default function HomePage() {
  const router = useRouter()
  const [authUser, setAuthUser] = useState<User | null>(null)
  const [poweredOn, setPoweredOn] = useState(false)
  const [started, setStarted] = useState(false)
  const [skipIntro, setSkipIntro] = useState(false)
  const [restoringView, setRestoringView] = useState(true)
  const [command, setCommand] = useState('')
  const [commandError, setCommandError] = useState('')
  const commandInput = useRef<HTMLInputElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)

  useEffect(() => onAuthStateChanged(auth, (currentUser) => setAuthUser(currentUser)), [])

  useEffect(() => {
    if (poweredOn && !started) commandInput.current?.focus({ preventScroll: true })
  }, [poweredOn, started])

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('view') === 'workspace') {
      setSkipIntro(true)
      setStarted(true)
      window.history.replaceState({}, '', '/')
    }
    setRestoringView(false)
  }, [])

  return (
    <main className={`${started ? 'experience entered' : 'experience'}${skipIntro ? ' skip-intro' : ''}`} style={restoringView ? { visibility: 'hidden' } : undefined}>
      <section className="intro" aria-label="OnTheGo">
        <div
          className={`terminal-scene ${poweredOn ? 'is-on' : 'is-off'}`}
          onClick={() => { if (poweredOn) commandInput.current?.focus() }}
          onPointerMove={(event) => {
            if (event.pointerType === 'touch') return
            const bounds = event.currentTarget.getBoundingClientRect()
            event.currentTarget.style.setProperty('--pointer-x', `${event.clientX - bounds.left}px`)
            event.currentTarget.style.setProperty('--pointer-y', `${event.clientY - bounds.top}px`)
            event.currentTarget.style.setProperty('--grid-glow', '1')
          }}
          onPointerLeave={(event) => {
            event.currentTarget.style.setProperty('--grid-glow', '0')
          }}
        >
          <div className="monitor">
            <img className="computer-svg" src="/images/wireframe-computer.svg" alt="" aria-hidden="true" />
            <div className="power-assembly" onClick={(event) => event.stopPropagation()}>
              <div className="switchboard" aria-label="Computer power switchboard">
                <svg className="sb-mesh" viewBox="0 0 100 120" preserveAspectRatio="none" aria-hidden="true">
                  <line x1="0" y1="0" x2="100" y2="120" stroke="#3ce88e" strokeWidth=".7" />
                  <line x1="100" y1="0" x2="0" y2="120" stroke="#3ce88e" strokeWidth=".7" />
                  <line x1="0" y1="60" x2="100" y2="60" stroke="#3ce88e" strokeWidth=".5" />
                </svg>
                <span className="sb-screw sb-tl" /><span className="sb-screw sb-tr" />
                <span className="sb-screw sb-bl" /><span className="sb-screw sb-br" />
                <div className="sb-header"><span className="sb-label">PWR</span><span className={`sb-led ${poweredOn ? 'on' : 'off'}`} /></div>
                <div className="sb-body">
                  <button type="button" role="switch" aria-checked={poweredOn} aria-label={poweredOn ? 'Turn computer off' : 'Turn computer on'} className={`sb-switch ${poweredOn ? 'on' : 'off'}`} onClick={() => setPoweredOn((previous) => !previous)}>
                    <span className="sb-rocker"><span>I</span><span>O</span></span>
                  </button>
                  <div className="sb-socket" aria-hidden="true"><span className="sb-pin sb-pin-top" /><span className="sb-pin sb-pin-left" /><span className="sb-pin sb-pin-right" /></div>
                </div>
                <span className="sb-status">{poweredOn ? 'ON' : 'OFF'}</span>
              </div>
              <svg className="power-cord" viewBox="0 0 140 80" preserveAspectRatio="none" aria-hidden="true">
                <rect x="0" y="32" width="12" height="16" rx="2" className="cord-plug" />
                <path d="M 12,40 C 26,40 30,56 42,58 C 50,59 52,48 47,45 C 42,42 46,62 58,62 C 66,62 68,50 63,47 C 58,44 62,64 74,63 C 82,62 84,50 79,47 C 74,44 79,63 92,60 C 108,56 118,48 140,48" className="cord-wire-outer" />
                <path d="M 12,40 C 26,40 30,56 42,58 C 50,59 52,48 47,45 C 42,42 46,62 58,62 C 66,62 68,50 63,47 C 58,44 62,64 74,63 C 82,62 84,50 79,47 C 74,44 79,63 92,60 C 108,56 118,48 140,48" className="cord-wire-inner" />
                <path d="M 12,40 C 26,40 30,56 42,58 C 50,59 52,48 47,45 C 42,42 46,62 58,62 C 66,62 68,50 63,47 C 58,44 62,64 74,63 C 82,62 84,50 79,47 C 74,44 79,63 92,60 C 108,56 118,48 140,48" className="cord-current" />
              </svg>
            </div>
            <div className="monitor-screen" aria-hidden={!poweredOn}>
              <div className="screen-content">
              <div className="terminal-code" aria-hidden="true">
                {terminalCode.map((line, index) => (
                  <div className="terminal-line" key={index}>
                    <span className="line-number">{index + 1}</span>
                    <span>{line || '\u00a0'}</span>
                  </div>
                ))}
              </div>
          {!started && (
            <form
              className="terminal-command"
              onSubmit={(event) => {
                event.preventDefault()
                if (!poweredOn) return
                if (command.trim().toLowerCase() === 'start') {
                  const emailNeedsVerification = authUser?.providerData.some((provider) => provider.providerId === 'password') && !authUser.emailVerified
                  if (authUser && !emailNeedsVerification) router.replace('/workspace')
                  else if (emailNeedsVerification) router.replace('/signin?returnTo=workspace')
                  else setStarted(true)
                } else {
                  setCommandError('Type start and press Enter')
                }
              }}
            >
              <span className="line-number" aria-hidden="true">{terminalCode.length + 1}</span>
              <span aria-hidden="true">{'}'}</span>
              <input
                ref={commandInput}
                      autoFocus={poweredOn}
                      disabled={!poweredOn}
                aria-label="Type start and press Enter to open OnTheGo"
                aria-describedby="command-feedback"
                value={command}
                onChange={(event) => {
                  setCommand(event.target.value)
                  setCommandError('')
                }}
                placeholder="type start to run"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                enterKeyHint="go"
                maxLength={40}
              />
                    <span id="command-feedback" className="command-feedback" role="status">{commandError}</span>
            </form>
          )}
              </div>
            </div>
          </div>
        </div>
        {started && <div className="intro-copy">
          <p className="eyebrow">OnTheGo</p>
          <h1>Work through the problem.<br />Write the solution yourself.</h1>
          <p>Practice data structures and algorithms with room to think.</p>
        </div>}
      </section>

      <section className="workspace-preview" id="workspace">
        <header className="workspace-header">
          <span className="workspace-brand">OnTheGo</span>
          <Link className="coming-soon-button" href="/signin?returnTo=workspace" aria-label="Open sign in for the practice workspace">
            Practice workspace <span>Coming soon</span>
          </Link>
        </header>
        <div className="workspace-grid">
          <aside className="problem-panel">
            <p className="panel-label">Problem 01 · Arrays</p>
            <h2>Find the pair</h2>
            <p>Given an array of numbers and a target, find two values that add up to that target.</p>
            <div className="example-box"><span>Input</span><code>[2, 7, 11, 15], target = 9</code></div>
          </aside>
          <div className="editor-panel" aria-label="Decorative code editor preview">
            <div className="editor-top"><span>solution.cpp</span><span className="editor-dot" /></div>
            <pre><code><span className="code-muted">1</span> <span className="code-purple">class</span> Solution {'{'}{'\n'}<span className="code-muted">2</span>   <span className="code-purple">public</span>:{'\n'}<span className="code-muted">3</span>     vector&lt;int&gt; findPair() {'{'}{'\n'}<span className="code-muted">4</span>       <span className="code-comment">// Your approach starts here</span>{'\n'}<span className="code-muted">5</span>       <span className="code-cursor"> </span>{'\n'}<span className="code-muted">6</span>     {'}'}{'\n'}<span className="code-muted">7</span> {'}'}</code></pre>
          </div>
          <aside className="hint-panel"><span className="hint-icon">✳</span><p className="panel-label">A small hint</p><p>What information could you remember as you scan each number?</p></aside>
        </div>
      </section>
    </main>
  )
}
