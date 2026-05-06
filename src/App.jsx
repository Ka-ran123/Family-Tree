import { useRef, useState, useCallback, useEffect } from 'react'
import familyData from './familyData.json'
import FamilyNode from './FamilyNode'

// Count total members
function countMembers(node) {
  let count = 1
  if (node.spouse) count++
  if (node.children) node.children.forEach(c => count += countMembers(c))
  return count
}

const STARS = Array.from({ length: 80 }, (_, i) => ({
  top: `${Math.random() * 100}%`,
  left: `${Math.random() * 100}%`,
  width: `${Math.random() * 3 + 1}px`,
  height: `${Math.random() * 3 + 1}px`,
  animationDuration: `${2 + Math.random() * 4}s`,
  animationDelay: `${Math.random() * 4}s`,
}))

export default function App() {
  const canvasRef = useRef(null)
  const [pos, setPos] = useState({ x: 0, y: 60 })
  const [scale, setScale] = useState(0.75)
  const dragging = useRef(false)
  const last = useRef({ x: 0, y: 0 })
  const totalMembers = countMembers(familyData.root)

  // Center tree on mount
  useEffect(() => {
    setPos({ x: window.innerWidth / 2, y: 80 })
  }, [])

  const onMouseDown = useCallback((e) => {
    if (e.button !== 0) return
    dragging.current = true
    last.current = { x: e.clientX, y: e.clientY }
    canvasRef.current.classList.add('dragging')
  }, [])

  const onMouseMove = useCallback((e) => {
    if (!dragging.current) return
    const dx = e.clientX - last.current.x
    const dy = e.clientY - last.current.y
    last.current = { x: e.clientX, y: e.clientY }
    setPos(p => ({ x: p.x + dx, y: p.y + dy }))
  }, [])

  const onMouseUp = useCallback(() => {
    dragging.current = false
    canvasRef.current?.classList.remove('dragging')
  }, [])

  const onWheel = useCallback((e) => {
    e.preventDefault()
    const delta = e.deltaY > 0 ? 0.92 : 1.08
    setScale(s => Math.min(2, Math.max(0.25, s * delta)))
  }, [])

  // Touch support
  const lastTouch = useRef(null)
  const onTouchStart = useCallback((e) => {
    if (e.touches.length === 1) {
      lastTouch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
    }
  }, [])
  const onTouchMove = useCallback((e) => {
    if (e.touches.length === 1 && lastTouch.current) {
      const dx = e.touches[0].clientX - lastTouch.current.x
      const dy = e.touches[0].clientY - lastTouch.current.y
      lastTouch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
      setPos(p => ({ x: p.x + dx, y: p.y + dy }))
    }
  }, [])

  const resetView = () => {
    setPos({ x: window.innerWidth / 2, y: 80 })
    setScale(0.75)
  }

  return (
    <div
      ref={canvasRef}
      className="canvas-area bg-animated relative"
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseUp}
      onWheel={onWheel}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={() => { lastTouch.current = null }}
    >
      {/* Stars */}
      {STARS.map((s, i) => (
        <div
          key={i}
          className="absolute rounded-full bg-white animate-twinkle"
          style={s}
        />
      ))}



      {/* Header overlay */}
      <div className="absolute top-0 left-0 right-0 z-20 pointer-events-none">
        <div className="flex items-start justify-between px-6 pt-5">
          {/* Title */}
          <div>
            <div className="flex items-center gap-3 mb-1">
              <span className="text-4xl animate-float inline-block">🌳</span>
              <h1 className="text-3xl md:text-4xl font-extrabold shimmer-text tracking-tight">
                {familyData.family} Family Tree
              </h1>
            </div>
            <p className="text-gray-400 text-xs ml-1">
              {totalMembers} family members · Drag to explore · Scroll to zoom
            </p>
          </div>

          {/* Stats */}
          <div className="hidden md:flex gap-3">
            {[
              { icon: '👑', label: 'Ancestor', val: 'Haribhai' },
              { icon: '⭐', label: 'Narrator', val: 'Karan' },
              { icon: '👨‍👩‍👧‍👦', label: 'Members', val: totalMembers },
            ].map(({ icon, label, val }) => (
              <div key={label} className="bg-[#1e1b3a] border border-white/10 rounded-xl px-3 py-2 text-center">
                <div className="text-lg">{icon}</div>
                <div className="text-white font-bold text-sm">{val}</div>
                <div className="text-gray-400 text-[10px]">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="absolute bottom-5 left-5 z-20 pointer-events-none">
        <div className="bg-[#1e1b3a] border border-white/10 rounded-2xl px-4 py-3">
          <div className="text-gray-400 text-[10px] font-semibold uppercase tracking-widest mb-2">Legend</div>
          <div className="flex flex-col gap-1.5">
            {[
              { color: 'bg-gradient-to-r from-blue-400 to-indigo-500', label: 'Male' },
              { color: 'bg-gradient-to-r from-pink-400 to-purple-500', label: 'Female' },
              { color: 'bg-gradient-to-r from-yellow-400 to-orange-500', label: 'Narrator (Karan)' },
              { color: 'bg-gray-500', label: 'Deceased' },
              { color: 'bg-emerald-500', label: 'Unmarried' },
            ].map(({ color, label }) => (
              <div key={label} className="flex items-center gap-2">
                <span className={`w-3 h-3 rounded-full ${color} shrink-0`} />
                <span className="text-gray-300 text-[11px]">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="absolute bottom-5 right-5 z-20 flex flex-col gap-2 pointer-events-auto">
        <button onClick={() => setScale(s => Math.min(2, s * 1.15))}
          className="bg-[#1e1b3a] border border-white/10 w-10 h-10 rounded-xl text-white text-xl font-bold hover:bg-[#2a2650] transition-all flex items-center justify-center">
          +
        </button>
        <button onClick={() => setScale(s => Math.max(0.25, s * 0.87))}
          className="bg-[#1e1b3a] border border-white/10 w-10 h-10 rounded-xl text-white text-xl font-bold hover:bg-[#2a2650] transition-all flex items-center justify-center">
          −
        </button>
        <button onClick={resetView}
          className="bg-[#1e1b3a] border border-white/10 w-10 h-10 rounded-xl text-white text-sm hover:bg-[#2a2650] transition-all flex items-center justify-center"
          title="Reset view">
          ⌂
        </button>
      </div>

      {/* Zoom indicator */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
        <div className="bg-[#1e1b3a] border border-white/10 rounded-full px-3 py-1 text-gray-400 text-[11px]">
          {Math.round(scale * 100)}%
        </div>
      </div>

      {/* Pannable / zoomable tree */}
      <div
        className="absolute"
        style={{
          transform: `translate(${pos.x}px, ${pos.y}px) scale(${scale})`,
          transformOrigin: 'top center',
          top: 0,
          left: 0,
          willChange: 'transform',
        }}
      >
        {/* Offset so tree is centered horizontally */}
        <div style={{ transform: 'translateX(-50%)' }}>
          <FamilyNode person={familyData.root} depth={0} />
        </div>
      </div>
    </div>
  )
}
