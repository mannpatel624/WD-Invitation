import { useCallback, useEffect, useMemo, useState } from 'react'
import { Controls } from './components/Controls'
import { Cursor } from './components/Cursor'
import { Shapes } from './components/Shapes'
import { wedding } from './config/wedding'
import { ScrollTrigger } from './lib/gsap'
import { Score } from './lib/music'
import { lockScroll, scrollTo, startSmoothScroll } from './lib/smoothScroll'
import { Closing } from './sections/Closing'
import { Countdown } from './sections/Countdown'
import { Events } from './sections/Events'
import { Hero } from './sections/Hero'
import { Interlude } from './sections/Interlude'
import { Opening } from './sections/Opening'
import { Venue } from './sections/Venue'

export default function App() {
  const [sealed, setSealed] = useState(true) // the envelope covers the page
  const [opened, setOpened] = useState(false) // the guest has broken the seal
  const [revealed, setRevealed] = useState(false) // the hero may begin
  const [playing, setPlaying] = useState(false)
  const score = useMemo(() => new Score(wedding.music), [])

  useEffect(() => {
    document.title = `${wedding.couple.first} & ${wedding.couple.second}`
    history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
    startSmoothScroll()
    document.fonts.ready.then(() => ScrollTrigger.refresh())
  }, [])

  useEffect(() => lockScroll(sealed), [sealed])

  // Be polite: fall silent when the guest switches tabs.
  useEffect(() => {
    const hush = () => {
      if (document.hidden) score.pause()
      else if (playing) void score.play()
    }
    document.addEventListener('visibilitychange', hush)
    return () => document.removeEventListener('visibilitychange', hush)
  }, [playing, score])

  const play = useCallback(() => {
    score.play().then(() => setPlaying(true), () => setPlaying(false))
  }, [score])

  const toggle = () => {
    if (!playing) return play()
    score.pause()
    setPlaying(false)
  }

  const replay = () => {
    lockScroll(false)
    scrollTo(0, true)
    setRevealed(false)
    setSealed(true)
  }

  return (
    <>
      <Shapes />
      {sealed && (
        <Opening
          onOpen={() => {
            setOpened(true)
            if (!playing) play()
          }}
          onRevealed={() => setRevealed(true)}
          onGone={() => {
            setSealed(false)
            ScrollTrigger.refresh()
          }}
        />
      )}
      <main inert={sealed}>
        <Hero revealed={revealed} />
        <Interlude />
        <Events />
        <Countdown />
        {wedding.venue.name && <Venue />}
        <Closing onReplay={replay} />
      </main>
      <Controls visible={opened} playing={playing} onToggle={toggle} />
      <Cursor />
    </>
  )
}
