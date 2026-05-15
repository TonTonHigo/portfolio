const LINKS = [
  { label: 'GitHub',   icon: '◈', href: 'https://github.com/', color: '#c4b5fd', border: '#7c3aed' },
  { label: 'LinkedIn', icon: '◆', href: 'https://linkedin.com/', color: '#93c5fd', border: '#2563eb' },
  { label: 'Email',    icon: '✉', href: 'mailto:ton@email.com', color: '#6ee7b7', border: '#059669' },
]

export default function ContactOverlay() {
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
        ── CONTACT ──
      </h1>

      <div className="max-w-md w-full flex flex-col gap-6">

        <p
          className="font-pixel text-[7px] sm:text-[9px] leading-loose text-center"
          style={{ color: '#c4b5fd' }}
        >
          Disponible pour des projets freelance,
          des collaborations ou juste discuter de jeux vidéo.
          N'hésite pas à me contacter !
        </p>

        {/* Liens */}
        <div className="flex flex-col gap-3">
          {LINKS.map(link => (
            <a
              key={link.label}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-pixel text-[8px] sm:text-[10px] flex items-center gap-4 px-5 py-4 no-underline"
              style={{
                background: '#2e1065',
                color: link.color,
                border: `2px solid ${link.border}`,
                boxShadow: `4px 4px 0 #1a0a35, 0 0 12px rgba(0,0,0,0.5)`,
              }}
            >
              <span style={{ fontSize: 18 }}>{link.icon}</span>
              {link.label}
              <span className="ml-auto opacity-60">▶</span>
            </a>
          ))}
        </div>

      </div>

      <p
        className="absolute bottom-6 font-pixel text-[5px] sm:text-[6px] opacity-40"
        style={{ color: '#c4b5fd' }}
      >
        [ CLIQUE SUR LE JEU OU ✕ POUR CONTINUER ]
      </p>
    </div>
  )
}
