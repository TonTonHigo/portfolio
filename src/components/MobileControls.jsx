import { useCallback } from 'react'

// Individual pixel-art styled button
function CtrlBtn({ label, onStart, onEnd, style = {} }) {
  const prevent = (e) => e.preventDefault()

  return (
    <button
      onTouchStart={(e) => { e.preventDefault(); onStart() }}
      onTouchEnd={(e) => { e.preventDefault(); onEnd() }}
      onMouseDown={onStart}
      onMouseUp={onEnd}
      onMouseLeave={onEnd}
      className="font-pixel select-none active:translate-y-0.5 cursor-pointer border-none outline-none"
      style={{
        width: 52,
        height: 52,
        background: 'rgba(124,58,237,0.7)',
        border: '3px solid #4c1d95',
        color: '#fde68a',
        fontSize: 14,
        boxShadow: '0 4px 0 #2e1065',
        touchAction: 'none',
        userSelect: 'none',
        WebkitUserSelect: 'none',
        ...style,
      }}
    >
      {label}
    </button>
  )
}

export default function MobileControls({ onInput }) {
  const set = useCallback((key, val) => {
    onInput(prev => ({ ...prev, [key]: val }))
  }, [onInput])

  return (
    <div className="fixed bottom-0 left-0 right-0 flex justify-between items-end p-4 pb-6 z-50 pointer-events-none md:hidden">
      {/* D-pad (left side) */}
      <div className="pointer-events-auto flex flex-col items-center gap-1">
        <div className="flex gap-1">
          <CtrlBtn
            label="◀"
            onStart={() => set('left', true)}
            onEnd={() => set('left', false)}
          />
          <CtrlBtn
            label="▶"
            onStart={() => set('right', true)}
            onEnd={() => set('right', false)}
          />
        </div>
      </div>

      {/* Jump button (right side) */}
      <div className="pointer-events-auto">
        <CtrlBtn
          label="▲"
          onStart={() => set('jump', true)}
          onEnd={() => set('jump', false)}
          style={{
            width: 64,
            height: 64,
            background: 'rgba(16,185,129,0.75)',
            border: '3px solid #065f46',
            boxShadow: '0 4px 0 #022c22',
          }}
        />
      </div>
    </div>
  )
}
