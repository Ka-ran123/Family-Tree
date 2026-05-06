import { useState } from 'react'
import PersonCard from './PersonCard'

function CouplePair({ person, depth }) {
  const delay = depth * 60
  const isHighlight = !!person.note?.includes('Self')
  return (
    <div className="flex items-center gap-2 justify-center">
      <PersonCard person={person} highlight={isHighlight} delay={delay} />
      {person.spouse && (
        <>
          <div className="flex flex-col items-center gap-0.5 shrink-0">
            <div className="w-5 h-px bg-gradient-to-r from-yellow-400/60 to-pink-400/60" />
            <div className="w-6 h-6 rounded-full bg-[#2a2040] border border-yellow-400/40 flex items-center justify-center text-xs">💍</div>
            <div className="w-5 h-px bg-gradient-to-r from-pink-400/60 to-yellow-400/60" />
          </div>
          <PersonCard person={person.spouse} delay={delay + 50} />
        </>
      )}
    </div>
  )
}

export default function FamilyNode({ person, depth = 0, defaultOpen = true }) {
  const hasChildren = person.children?.length > 0
  const childCount = person.children?.length ?? 0
  const [open, setOpen] = useState(defaultOpen)

  return (
    <div
      className="flex flex-col items-center animate-fade-in"
      style={{ animationDelay: `${depth * 60}ms` }}
    >
      <CouplePair person={person} depth={depth} />

      {hasChildren && (
        <>
          {/* Toggle button */}
          <button
            onClick={() => setOpen(o => !o)}
            className="mt-1 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold
              border transition-all duration-200 z-10
              bg-[#1e1b3a] hover:bg-[#2a2650]
              border-yellow-400/50 hover:border-yellow-400
              text-yellow-300 hover:text-yellow-200
              shadow-md hover:shadow-yellow-500/20"
            title={open ? 'Collapse' : `Expand ${childCount} children`}
          >
            {open ? '−' : '+'}
          </button>

          {/* Badge showing hidden count */}
          {!open && (
            <div className="mt-1 text-[10px] text-yellow-400/70 font-medium">
              {childCount} {childCount === 1 ? 'child' : 'children'}
            </div>
          )}

          {open && (
            <div className="flex flex-col items-center">
              {/* vertical stem down */}
              <div className="connector-v" style={{ height: '20px' }} />

              <div className="relative flex items-start justify-center">
                {/* horizontal bar across children */}
                {childCount > 1 && (
                  <div
                    className="connector-h absolute top-0"
                    style={{
                      left: `calc(50% - (${childCount - 1} * 50%))`,
                      right: `calc(50% - (${childCount - 1} * 50%))`,
                      minWidth: '2px',
                    }}
                  />
                )}

                <div className="flex gap-6 lg:gap-10 items-start">
                  {person.children.map((child) => (
                    <div key={child.id} className="flex flex-col items-center">
                      <div className="connector-v" style={{ height: '20px' }} />
                      <FamilyNode person={child} depth={depth + 1} defaultOpen={depth < 1} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
