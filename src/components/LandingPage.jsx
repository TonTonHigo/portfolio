import { useEffect, useRef, useState } from 'react'

// Mini pixel-art background drawn on canvas
function StarCanvas() {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    let raf

    const resize = () => {
      canvas.width  = canvas.clientWidth
      canvas.height = canvas.clientHeight
    }
    resize()
    window.addEventListener('resize', resize)

    // Generate stars
    const stars = Array.from({ length: 160 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.85,
      r: Math.random() < 0.2 ? 2 : 1,
      t: Math.random() * Math.PI * 2,
    }))

    // Simple pixel "hills" silhouette
    const hills = [
      { x: 0.05, w: 0.18, h: 0.22 },
      { x: 0.2,  w: 0.22, h: 0.18 },
      { x: 0.38, w: 0.25, h: 0.26 },
      { x: 0.6,  w: 0.20, h: 0.16 },
      { x: 0.75, w: 0.28, h: 0.24 },
    ]

    let t = 0
    const draw = () => {
      const w = canvas.width
      const h = canvas.height
      t += 0.01

      // Sky gradient
      const grad = ctx.createLinearGradient(0, 0, 0, h)
      grad.addColorStop(0,   '#08021a')
      grad.addColorStop(0.6, '#1a0a35')
      grad.addColorStop(1,   '#2d1b4e')
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, w, h)

      // Stars
      for (const s of stars) {
        const bright = 0.5 + 0.5 * Math.sin(s.t + t)
        ctx.fillStyle = `rgba(232,224,255,${bright})`
        ctx.fillRect(s.x * w - s.r / 2, s.y * h - s.r / 2, s.r, s.r)
      }

      // Moon
      ctx.fillStyle = '#fef3c7'
      ctx.beginPath()
      ctx.arc(w * 0.82, h * 0.12, 28, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = 'rgba(0,0,0,0.1)'
      ctx.beginPath()
      ctx.arc(w * 0.82 + 8, h * 0.12 - 6, 8, 0, Math.PI * 2)
      ctx.fill()

      // Silhouette hills
      ctx.fillStyle = '#0d0620'
      for (const hill of hills) {
        const cx = hill.x * w
        const hw = hill.w * w
        const hh = hill.h * h
        ctx.beginPath()
        ctx.ellipse(cx + hw / 2, h * 0.88, hw / 2, hh, 0, Math.PI, 0)
        ctx.lineTo(cx + hw, h)
        ctx.lineTo(cx, h)
        ctx.closePath()
        ctx.fill()
      }

      // Ground
      const gGrad = ctx.createLinearGradient(0, h * 0.86, 0, h)
      gGrad.addColorStop(0, '#2d5a1b')
      gGrad.addColorStop(0.1, '#1a0d08')
      gGrad.addColorStop(1, '#0a0604')
      ctx.fillStyle = gGrad
      ctx.fillRect(0, h * 0.87, w, h * 0.13)

      raf = requestAnimationFrame(draw)
    }

    draw()
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return <canvas ref={ref} className="absolute inset-0 w-full h-full" />
}

export default function LandingPage({ onPlay }) {
  const [hover, setHover] = useState(false)
  const [pressed, setPressed] = useState(false)

  const handlePlay = () => {
    setPressed(true)
    setTimeout(onPlay, 200)
  }

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center overflow-hidden scanlines">
      <StarCanvas />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center gap-8 px-4 text-center">

        {/* Title */}
        <div className="flex flex-col items-center gap-4">
          <div
            className="font-pixel text-[10px] sm:text-sm md:text-base tracking-widest"
            style={{ color: '#a78bfa', textShadow: '0 0 20px #7c3aed' }}
          >
            PLAYER ONE
          </div>
          <h1
            className="font-pixel text-2xl sm:text-4xl md:text-5xl leading-tight"
            style={{
              color: '#fde68a',
              textShadow: '4px 4px 0 #4c1d95, 0 0 30px #7c3aed',
            }}
          >
            HUGO
          </h1>
          <div
            className="font-pixel text-[8px] sm:text-xs md:text-sm"
            style={{ color: '#c4b5fd', textShadow: '2px 2px 0 #2e1065' }}
          >
            DÉVELOPPEUR WEB
          </div>
        </div>

        {/* Pixel divider */}
        <div className="flex items-center gap-2">
          {Array.from({ length: 7 }).map((_, i) => (
            <div
              key={i}
              className="w-3 h-3"
              style={{
                background: i === 3 ? '#fde68a' : '#7c3aed',
                boxShadow: i === 3 ? '0 0 8px #fde68a' : 'none',
              }}
            />
          ))}
        </div>

        {/* PLAY button */}
        <button
          onMouseEnter={() => setHover(true)}
          onMouseLeave={() => setHover(false)}
          onMouseDown={() => setPressed(true)}
          onMouseUp={() => setPressed(false)}
          onClick={handlePlay}
          className="font-pixel relative cursor-pointer select-none outline-none border-none bg-transparent"
          style={{ fontSize: 'clamp(10px, 2.5vw, 16px)' }}
        >
          {/* Button shadow layer */}
          <div
            className="absolute inset-0 translate-y-1.5"
            style={{ background: '#2e1065', transform: `translateY(${pressed ? 2 : 6}px)` }}
          />
          {/* Button main */}
          <div
            className="relative px-10 py-4 transition-transform duration-75"
            style={{
              background: hover ? '#9b59f0' : '#7c3aed',
              color: '#fde68a',
              transform: `translateY(${pressed ? 4 : 0}px)`,
              boxShadow: hover ? '0 0 24px #7c3aed' : 'none',
              border: '3px solid #4c1d95',
            }}
          >
            ▶ PLAY
          </div>
        </button>

        {/* Controls hint */}
        <div
          className="font-pixel text-[6px] sm:text-[8px] opacity-60"
          style={{ color: '#c4b5fd' }}
        >
          UTILISE ZQSD / WASD POUR JOUER
        </div>
      </div>

      {/* Animated pixel "ground" bar */}
      <div className="absolute bottom-0 left-0 right-0 h-6 z-10" style={{ background: '#2d5a1b' }} />
      <div className="absolute bottom-6 left-0 right-0 h-1 z-10" style={{ background: '#3a7a22' }} />
    </div>
  )
}
