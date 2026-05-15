import { useEffect, useRef, useCallback } from 'react'
import { projects } from '../data/projects'

export default function ProjectDetailOverlay({ currentIndex, onClose }) {
  const scrollRef = useRef(null)
  const project = projects[currentIndex]

  // Scroll helper
  const scroll = useCallback((delta) => {
    scrollRef.current?.scrollBy({ top: delta, behavior: 'smooth' })
  }, [])

  // Clavier : S / ArrowDown = bas, Z / W / ArrowUp = haut, Escape = fermer
  useEffect(() => {
    const handler = (e) => {
      const k = e.key.toLowerCase()
      if (k === 'escape')                        { onClose(); return }
      if (k === 's' || k === 'arrowdown')        { e.preventDefault(); scroll(120) }
      if (k === 'w' || k === 'z' || k === 'arrowup') { e.preventDefault(); scroll(-120) }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [scroll, onClose])

  // Molette souris
  const handleWheel = useCallback((e) => {
    e.preventDefault()
    scrollRef.current?.scrollBy({ top: e.deltaY * 1.2, behavior: 'auto' })
  }, [])

  return (
    <div
      className="absolute inset-0 flex flex-col"
      style={{ background: 'linear-gradient(160deg, #0d0620 0%, #1a0a35 50%, #2d1b4e 100%)' }}
    >
      {/* Header fixe */}
      <div
        className="shrink-0 flex items-center justify-between px-6 py-4"
        style={{ borderBottom: '2px solid #4c1d95' }}
      >
        <h1
          className="font-pixel text-[8px] sm:text-xs"
          style={{ color: '#fde68a', textShadow: '2px 2px 0 #4c1d95' }}
        >
          ── {project.title} ──
        </h1>
        <button
          onClick={onClose}
          className="font-pixel text-[7px] cursor-pointer border-none bg-transparent outline-none"
          style={{ color: '#c4b5fd' }}
        >
          ✕ FERMER
        </button>
      </div>

      {/* Zone scrollable */}
      <div
        ref={scrollRef}
        onWheel={handleWheel}
        className="flex-1 overflow-y-auto px-6 py-8"
        style={{ scrollbarWidth: 'thin', scrollbarColor: '#4c1d95 #0d0620' }}
      >
        <div className="max-w-2xl mx-auto flex flex-col gap-8">

          {/* Barre couleur */}
          <div
            className="w-full h-2"
            style={{ background: project.color, boxShadow: `0 0 20px ${project.color}` }}
          />

          {/* Titre grand */}
          <h2
            className="font-pixel text-xl sm:text-3xl leading-relaxed"
            style={{ color: '#fde68a', textShadow: '4px 4px 0 #2e1065' }}
          >
            {project.title}
          </h2>

          {/* Description complète */}
          <p
            className="font-pixel text-[8px] sm:text-[10px] leading-loose"
            style={{ color: '#c4b5fd' }}
          >
            {project.description}
          </p>

          {/* Stack technique */}
          <div className="flex flex-col gap-3">
            <p className="font-pixel text-[7px] sm:text-[8px]" style={{ color: '#fde68a' }}>
              STACK TECHNIQUE
            </p>
            <div className="flex flex-wrap gap-2">
              {project.tech.map(t => (
                <span
                  key={t}
                  className="font-pixel text-[7px] sm:text-[8px] px-3 py-1.5"
                  style={{
                    background: '#2e1065',
                    color: '#a78bfa',
                    border: `2px solid ${project.color}`,
                    boxShadow: `0 0 8px ${project.color}40`,
                  }}
                >
                  {t}
                </span>
              ))}
            </div>
          </div>

          {/* Lien ouvrir */}
          {project.url && project.url !== '#' && (
            <a
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-pixel text-[8px] sm:text-[10px] text-center py-4 no-underline block"
              style={{
                background: project.color,
                color: '#fde68a',
                border: '3px solid rgba(0,0,0,0.3)',
                boxShadow: `0 6px 0 rgba(0,0,0,0.4), 0 0 20px ${project.color}60`,
              }}
            >
              ▶ OUVRIR LE PROJET
            </a>
          )}

          {/* Espace bas pour scroll confortable */}
          <div className="h-16" />
        </div>
      </div>

      {/* Footer — hint scroll */}
      <div
        className="shrink-0 py-3 text-center"
        style={{ borderTop: '2px solid #4c1d95' }}
      >
        <p className="font-pixel text-[5px] sm:text-[6px] opacity-50" style={{ color: '#c4b5fd' }}>
          S / ↓ SCROLL BAS &nbsp;|&nbsp; Z·W / ↑ SCROLL HAUT &nbsp;|&nbsp; MOLETTE &nbsp;|&nbsp; ESC FERMER
        </p>
      </div>
    </div>
  )
}
