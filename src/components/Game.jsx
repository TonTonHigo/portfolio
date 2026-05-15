import { useEffect, useRef, useState, useCallback } from 'react'
import { GameEngine } from '../game/GameEngine'
import { projects } from '../data/projects'
import MobileControls from './MobileControls'
import AboutOverlay from '../overlays/AboutOverlay'
import ProjectsOverlay from '../overlays/ProjectsOverlay'
import ProjectDetailOverlay from '../overlays/ProjectDetailOverlay'
import ContactOverlay from '../overlays/ContactOverlay'

// Dérive le gameMode depuis l'overlay actif
function overlayToGameMode(overlay) {
  if (overlay === 'projects' || overlay === 'project_detail') return overlay
  return 'normal'
}

export default function Game() {
  const canvasRef = useRef(null)
  const engineRef = useRef(null)
  const currentProjectRef = useRef(0)

  const [overlay, setOverlay] = useState(null)
  const [projectIdx, setProjectIdx] = useState(0)
  const [mobileInput, setMobileInput] = useState({ left: false, right: false, jump: false })

  useEffect(() => { currentProjectRef.current = projectIdx }, [projectIdx])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const engine = new GameEngine(canvas, {
      onBlockHit: (type) => {
        if (type === 'retour') {
          setOverlay(null)
        } else if (type === 'voir') {
          setOverlay('project_detail')
        } else if (type === 'projects_active') {
          // bloc décoratif — ne rien faire
        } else {
          setOverlay(type)
        }
      },
      onButtonAction: (action) => {
        if (action === 'prev') {
          setProjectIdx(i => Math.max(0, i - 1))
          setOverlay('projects')
        } else if (action === 'next') {
          setProjectIdx(i => Math.min(projects.length - 1, i + 1))
          setOverlay('projects')
        }
      },
    })

    engineRef.current = engine
    engine.start()
    return () => engine.stop()
  }, [])

  useEffect(() => {
    if (engineRef.current) engineRef.current.setMobileInput(mobileInput)
  }, [mobileInput])

  // Synchronise le mode du moteur avec l'overlay React
  useEffect(() => {
    engineRef.current?.setGameMode(overlayToGameMode(overlay))
  }, [overlay])

  const closeOverlay = useCallback(() => setOverlay(null), [])
  const closeDetail  = useCallback(() => setOverlay('projects'), [])

  const handlePrev = useCallback(() => setProjectIdx(i => Math.max(0, i - 1)), [])
  const handleNext = useCallback(() => setProjectIdx(i => Math.min(projects.length - 1, i + 1)), [])

  // Le canvas est cliquable pour fermer, sauf en project_detail (le scroll passerait au travers)
  const canvasClickClose = overlay && overlay !== 'project_detail' ? closeOverlay : undefined

  return (
    <div className="relative w-full h-full overflow-hidden scanlines" style={{ background: '#0d0620' }}>

      {/* ── Fond : overlay derrière le canvas ── */}
      <div className="absolute inset-0" style={{ zIndex: 5 }}>
        {overlay === 'about'          && <AboutOverlay />}
        {overlay === 'projects'       && (
          <ProjectsOverlay
            currentIndex={projectIdx}
            onPrev={handlePrev}
            onNext={handleNext}
          />
        )}
        {overlay === 'project_detail' && (
          <ProjectDetailOverlay currentIndex={projectIdx} onClose={closeDetail} />
        )}
        {overlay === 'contact'        && <ContactOverlay />}
      </div>

      {/* ── Canvas — semi-transparent quand overlay actif ── */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
        onClick={canvasClickClose}
        style={{
          zIndex: 10,
          imageRendering: 'pixelated',
          opacity: overlay ? 0.3 : 1,
          transition: 'opacity 0.25s ease',
          cursor: canvasClickClose ? 'pointer' : 'default',
        }}
      />

      {/* ── Bouton fermer (sauf en project_detail qui a son propre header) ── */}
      {overlay && overlay !== 'project_detail' && (
        <button
          onClick={closeOverlay}
          className="absolute top-4 right-4 font-pixel cursor-pointer border-none outline-none"
          style={{
            zIndex: 30,
            background: '#4c1d95',
            color: '#fde68a',
            padding: '8px 14px',
            fontSize: '10px',
            boxShadow: '0 4px 0 #2e1065',
          }}
        >
          ✕ FERMER
        </button>
      )}

      {/* ── Contrôles mobiles ── */}
      <div style={{ zIndex: 30, position: 'relative' }}>
        <MobileControls onInput={setMobileInput} />
      </div>
    </div>
  )
}
