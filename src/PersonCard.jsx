import { useState } from 'react'

const getInitials = (name) =>
  name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase()

const cardStyle = (person, highlight) => {
  if (highlight) return 'border-yellow-400/80 bg-[#2d2010] shadow-yellow-500/20'
  if (person.status === 'deceased') return 'border-gray-500/50 bg-[#1a1a1a] opacity-75'
  if (person.gender === 'female') return 'border-pink-400/50 bg-[#25102a] shadow-pink-500/10'
  return 'border-blue-400/50 bg-[#0f1a2e] shadow-blue-500/10'
}

const avatarStyle = (person, highlight) => {
  if (highlight) return 'from-yellow-400 to-orange-500'
  if (person.status === 'deceased') return 'from-gray-500 to-gray-600'
  if (person.gender === 'female') return 'from-pink-400 to-purple-500'
  return 'from-blue-400 to-indigo-500'
}

export default function PersonCard({ person, highlight = false, delay = 0 }) {
  const [hovered, setHovered] = useState(false)
  const isDeceased = person.status === 'deceased'
  const isUnmarried = person.maritalStatus === 'unmarried'
  const isAncestor = person.status === 'ancestor'

  return (
    <div
      className={`animate-fade-in relative rounded-2xl px-3 pt-3 pb-2 text-center
        shadow-lg border transition-all duration-300 hover:-translate-y-1 hover:scale-105
        ${cardStyle(person, highlight)}
        ${highlight ? 'animate-pulse-ring' : ''}`}
      style={{ animationDelay: `${delay}ms`, minWidth: '100px', maxWidth: '130px' }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Avatar circle */}
      <div className={`mx-auto mb-2 w-10 h-10 rounded-full bg-gradient-to-br ${avatarStyle(person, highlight)}
        flex items-center justify-center text-white font-bold text-sm shadow-lg`}>
        {getInitials(person.name)}
      </div>

      {/* Name */}
      <div className={`text-[11px] font-semibold leading-tight ${isDeceased ? 'text-gray-400' : 'text-white/90'}`}>
        {person.name}
      </div>

      {/* Badges */}
      <div className="flex flex-wrap justify-center gap-1 mt-1">
        {isDeceased && (
          <span className="text-[9px] bg-gray-700/60 text-gray-400 rounded-full px-1.5 py-0.5">✝ Deceased</span>
        )}
        {isAncestor && (
          <span className="text-[9px] bg-yellow-900/60 text-yellow-300 rounded-full px-1.5 py-0.5">👑 Ancestor</span>
        )}
        {isUnmarried && (
          <span className="text-[9px] bg-emerald-900/60 text-emerald-300 rounded-full px-1.5 py-0.5">Unmarried</span>
        )}
        {highlight && (
          <span className="text-[9px] bg-yellow-500/20 text-yellow-300 rounded-full px-1.5 py-0.5">⭐ You</span>
        )}
      </div>

      {/* Tooltip */}
      {hovered && person.note && (
        <div className="tooltip absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 w-40
          bg-gray-900/95 border border-yellow-500/50 text-yellow-200 text-[10px]
          rounded-xl px-3 py-2 shadow-2xl">
          💬 {person.note}
          <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-yellow-500/50" />
        </div>
      )}
    </div>
  )
}
