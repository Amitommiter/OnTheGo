'use client'

import { useEffect, useRef, useState } from 'react'

const videoId = 'tRsQsTMvPNg'

type YouTubePlayer = {
  playVideo: () => void
  pauseVideo: () => void
  setVolume: (volume: number) => void
  getPlayerState: () => number
}

type YouTubeAPI = {
  Player: new (element: HTMLIFrameElement, options: {
    events: {
      onReady: (event: { target: YouTubePlayer }) => void
      onStateChange: (event: { data: number }) => void
      onAutoplayBlocked: () => void
      onError: () => void
    }
  }) => YouTubePlayer
}

declare global {
  interface Window {
    YT?: YouTubeAPI
    onYouTubeIframeAPIReady?: () => void
  }
}

let apiPromise: Promise<YouTubeAPI> | null = null

function loadYouTubeAPI(): Promise<YouTubeAPI> {
  if (window.YT?.Player) return Promise.resolve(window.YT)
  if (apiPromise) return apiPromise
  apiPromise = new Promise<YouTubeAPI>((resolve, reject) => {
    const previousCallback = window.onYouTubeIframeAPIReady
    window.onYouTubeIframeAPIReady = () => {
      previousCallback?.()
      if (window.YT) resolve(window.YT)
      else reject(new Error('YouTube API did not load'))
    }
    const script = document.createElement('script')
    script.src = 'https://www.youtube.com/iframe_api'
    script.async = true
    script.onerror = () => reject(new Error('YouTube API could not load'))
    document.head.appendChild(script)
  }).catch((error) => {
    apiPromise = null
    throw error
  })
  return apiPromise as Promise<YouTubeAPI>
}

export default function AmbientPlayer({ poweredOn }: { poweredOn: boolean }) {
  const iframe = useRef<HTMLIFrameElement>(null)
  const player = useRef<YouTubePlayer | null>(null)
  const card = useRef<HTMLElement>(null)
  const drag = useRef<{ x: number; y: number; right: number; bottom: number } | null>(null)
  const power = useRef(poweredOn)
  const [position, setPosition] = useState<{ right: number; bottom: number } | null>(null)
  const [ready, setReady] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [volume, setVolume] = useState(40)
  const [expanded, setExpanded] = useState(false)
  const [message, setMessage] = useState('')

  power.current = poweredOn

  useEffect(() => {
    let active = true
    loadYouTubeAPI().then((YT) => {
      if (!active || !iframe.current) return
      player.current = new YT.Player(iframe.current, {
        events: {
          onReady: ({ target }) => {
            if (!active) return
            target.setVolume(40)
            setReady(true)
          },
          onStateChange: ({ data }) => {
            if (!active) return
            if (data === 1 && !power.current) {
              player.current?.pauseVideo()
              return
            }
            setPlaying(data === 1)
            if (data === 1) setMessage('')
          },
          onAutoplayBlocked: () => {
            if (active && power.current) setMessage('Press play to start the live stream')
          },
          onError: () => {
            if (active) setMessage('This stream cannot play here. Open it on YouTube.')
          },
        },
      })
    }).catch(() => {
      if (active) setMessage('YouTube could not load. Check your connection.')
    })
    return () => {
      active = false
      player.current?.pauseVideo()
      player.current = null
    }
  }, [])

  useEffect(() => {
    if (!ready || !player.current) return
    if (poweredOn) {
      player.current.playVideo()
    } else {
      player.current.pauseVideo()
      setMessage('')
    }
  }, [poweredOn, ready])

  function togglePlayback() {
    if (!poweredOn || !ready || !player.current) return
    if (player.current.getPlayerState() === 1) player.current.pauseVideo()
    else player.current.playVideo()
  }

  function startDrag(event: React.PointerEvent<HTMLButtonElement>) {
    if (!card.current) return
    const bounds = card.current.getBoundingClientRect()
    drag.current = { x: event.clientX, y: event.clientY, right: window.innerWidth - bounds.right, bottom: window.innerHeight - bounds.bottom }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function moveDrag(event: React.PointerEvent<HTMLButtonElement>) {
    if (!drag.current || !card.current) return
    const { x, y, right, bottom } = drag.current
    const maxWidth = Math.min(320, window.innerWidth - 16)
    setPosition({
      right: Math.max(8, Math.min(window.innerWidth - maxWidth - 8, right - (event.clientX - x))),
      bottom: Math.max(8, Math.min(window.innerHeight - card.current.offsetHeight - 8, bottom - (event.clientY - y))),
    })
  }

  const embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}?enablejsapi=1&playsinline=1&controls=0&disablekb=1&fs=0`

  return (
    <aside
      ref={card}
      className={`ambient-player ${expanded ? 'is-expanded' : ''} ${playing ? 'is-playing' : ''}`}
      aria-label="Claude FM live player"
      style={position || undefined}
      onPointerLeave={() => setExpanded(false)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setExpanded(false)
      }}
    >
      <div className="ambient-video">
        <iframe
          ref={iframe}
          src={embedUrl}
          title="Claude FM live stream on YouTube"
          width="85"
          height="48"
          allow="autoplay; encrypted-media; picture-in-picture"
        />
      </div>
      <div className="ambient-details">
        <div className="ambient-titlebar">
          <button
            className="ambient-drag"
            type="button"
            aria-label="Drag player"
            onPointerDown={startDrag}
            onPointerMove={moveDrag}
            onPointerUp={() => { drag.current = null }}
            onPointerCancel={() => { drag.current = null }}
          >⋮⋮</button>
        </div>
        <div className="ambient-extra">
          <strong>Claude FM</strong>
          <p>Music for thinking</p>
        </div>
        <div className="ambient-controls">
          <button type="button" className="ambient-wave" onClick={togglePlayback} disabled={!poweredOn || !ready} aria-label={playing ? 'Pause stream' : 'Play stream'} title={playing ? 'Pause sound' : 'Play sound'}>
            {Array.from({ length: 21 }, (_, index) => <span key={index} aria-hidden="true" style={{ height: `${28 + ((index * 19) % 60)}%` }} />)}
          </button>
          <button type="button" className="ambient-expand" onClick={() => setExpanded((value) => !value)} aria-label={expanded ? 'Collapse player details' : 'Expand player details'} aria-expanded={expanded}>
            {expanded ? '−' : '+'}
          </button>
        </div>
        <div className="ambient-extra ambient-volume-row">
          <label htmlFor="ambient-volume">Volume</label>
          <input id="ambient-volume" type="range" min="0" max="100" value={volume} onChange={(event) => {
            const nextVolume = Number(event.target.value)
            setVolume(nextVolume)
            player.current?.setVolume(nextVolume)
          }} disabled={!ready} />
          <a href={`https://www.youtube.com/live/${videoId}`} target="_blank" rel="noopener noreferrer">YouTube ↗</a>
        </div>
        <span className="ambient-message" role="status">{message || (!poweredOn ? 'Turn on the computer to play' : !ready ? 'Connecting to YouTube…' : '')}</span>
      </div>
    </aside>
  )
}
