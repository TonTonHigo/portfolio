export default function AboutOverlay() {
  return (
    <div
      className="absolute inset-0 flex flex-col items-center justify-center px-6 py-12"
      style={{
        background: 'linear-gradient(160deg, #0d0620 0%, #1a0a35 50%, #2d1b4e 100%)',
      }}
    >
      {/* Titre */}
      <h1
        className="font-pixel text-lg sm:text-2xl md:text-3xl mb-8 sm:mb-12 text-center"
        style={{
          color: '#fde68a',
          textShadow: '4px 4px 0 #4c1d95, 0 0 40px rgba(124,58,237,0.6)',
          letterSpacing: '0.1em',
        }}
      >
        ── À PROPOS ──
      </h1>

      <div className="max-w-2xl w-full flex flex-col gap-6 sm:gap-8">

        {/* Avatar + intro */}
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <div
            className="shrink-0 flex items-center justify-center text-4xl"
            style={{
              width: 80, height: 80,
              background: '#2e1065',
              border: '4px solid #7c3aed',
              boxShadow: '4px 4px 0 #1a0a35, 0 0 20px rgba(124,58,237,0.4)',
            }}
          >
            👾
          </div>
          <p
            className="font-pixel text-[8px] sm:text-[10px] leading-loose text-center sm:text-left"
            style={{ color: '#fde68a' }}
          >
            SALUT, MOI C'EST HUGO !
          </p>
        </div>

        {/* Paragraphe */}
        <p
          className="font-pixel text-[7px] sm:text-[9px] leading-loose text-center sm:text-left"
          style={{ color: '#c4b5fd' }}
        >
          Développeur web passionné par les jeux vidéo depuis toujours.
          Je crée des expériences web interactives avec React, Node.js
          et tout ce qui touche au pixel art et à la game culture.
        </p>

        <p
          className="font-pixel text-[7px] sm:text-[9px] leading-loose text-center sm:text-left"
          style={{ color: '#c4b5fd' }}
        >
          Quand je ne code pas, je joue — et vice-versa.
          Ce portfolio en est la preuve ! ▶
        </p>

        {/* Compétences */}
        <div className="flex flex-wrap justify-center sm:justify-start gap-3">
          {['React', 'JavaScript', 'Node.js', 'CSS', 'Pixel Art'].map(skill => (
            <span
              key={skill}
              className="font-pixel text-[6px] sm:text-[7px] px-3 py-1.5"
              style={{
                background: '#2e1065',
                color: '#a78bfa',
                border: '2px solid #4c1d95',
                boxShadow: '2px 2px 0 #1a0a35',
              }}
            >
              {skill}
            </span>
          ))}
        </div>

      </div>

      {/* Hint */}
      <p
        className="absolute bottom-6 font-pixel text-[5px] sm:text-[6px] opacity-40"
        style={{ color: '#c4b5fd' }}
      >
        [ CLIQUE SUR LE JEU OU ✕ POUR CONTINUER ]
      </p>
    </div>
  )
}
