import { useEffect, useRef, useState } from 'react'
import { projects } from '../data/projects'

function NavBtn({ label, onClick, color, shadow, disabled }) {
  return (
    <button
      onClick={disabled ? undefined : onClick}
      className="font-pixel text-[7px] sm:text-[9px] px-4 py-2 border-none outline-none"
      style={{
        background: disabled ? '#2e1065' : color,
        color: disabled ? '#4c1d95' : '#fde68a',
        boxShadow: disabled ? 'none' : `0 4px 0 ${shadow}`,
        cursor: disabled ? 'default' : 'pointer',
      }}
    >
      {label}
    </button>
  )
}

export default function ProjectsOverlay({ currentIndex, onPrev, onNext }) {
  const project = projects[currentIndex]
  const prevIdxRef = useRef(currentIndex)
  const [slideDir, setSlideDir] = useState(null)   // 'left' | 'right' | null
  const [slideKey, setSlideKey] = useState(0)       // force remount du contenu animé

  // Détecter la direction quand l'index change
  useEffect(() => {
    if (currentIndex !== prevIdxRef.current) {
      const dir = currentIndex > prevIdxRef.current ? 'left' : 'right'
      setSlideDir(dir)
      setSlideKey(k => k + 1)
      prevIdxRef.current = currentIndex
    }
  }, [currentIndex])

  return (
    <div
      className="absolute inset-0 flex flex-col items-center justify-center px-6 py-12 overflow-hidden"
      style={{
        background: 'linear-gradient(160deg, #0d0620 0%, #1a0a35 50%, #2d1b4e 100%)',
      }}
    >
      {/* Titre fixe */}
      <h1
        className="font-pixel text-lg sm:text-2xl md:text-3xl mb-6 sm:mb-10 text-center shrink-0"
        style={{
          color: '#fde68a',
          textShadow: '4px 4px 0 #4c1d95, 0 0 40px rgba(124,58,237,0.6)',
          letterSpacing: '0.1em',
        }}
      >
        ── PROJETS ──
      </h1>

      {/* Contenu animé — change de direction à chaque slide */}
      <div
        key={slideKey}
        className="max-w-2xl w-full flex flex-col gap-5"
        style={{
          animation: slideDir
            ? `slideIn${slideDir === 'left' ? 'FromRight' : 'FromLeft'} 0.35s ease forwards`
            : 'none',
        }}
      >
        {/* Dots */}
        <div className="flex justify-center gap-2">
          {projects.map((_, i) => (
            <div
              key={i}
              className="w-3 h-3 transition-all duration-300"
              style={{
                background: i === currentIndex ? '#fde68a' : '#4c1d95',
                boxShadow: i === currentIndex ? '0 0 8px #fde68a' : 'none',
              }}
            />
          ))}
        </div>

        {/* Barre couleur */}
        <div
          className="w-full h-1.5"
          style={{ background: project.color, boxShadow: `0 0 16px ${project.color}` }}
        />

        {/* Titre projet */}
        <h2
          className="font-pixel text-sm sm:text-xl text-center"
          style={{ color: '#fde68a', textShadow: '2px 2px 0 #2e1065' }}
        >
          {project.title}
        </h2>

        {/* Description */}
        <p
          className="font-pixel text-[7px] sm:text-[9px] leading-loose text-center"
          style={{ color: '#c4b5fd' }}
        >
          {project.description}
        </p>

        {/* Stack */}
        <div className="flex flex-wrap justify-center gap-2">
          {project.tech.map(t => (
            <span
              key={t}
              className="font-pixel text-[6px] sm:text-[7px] px-3 py-1"
              style={{ background: '#2e1065', color: '#a78bfa', border: '2px solid #4c1d95' }}
            >
              {t}
            </span>
          ))}
        </div>

      </div>

      {/* Hint navigation */}
      <p
        className="absolute bottom-6 font-pixel text-[5px] sm:text-[6px] text-center opacity-50 px-4"
        style={{ color: '#c4b5fd' }}
      >
        MARCHE SUR ◀ AVANT / APRÈS ▶ DANS LE JEU POUR NAVIGUER &nbsp;|&nbsp; CLIQUE OU ✕ POUR FERMER
      </p>
    </div>
  )
}
