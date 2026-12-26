'use client'

import { useState } from 'react'
import type { Port, Role } from '@/lib/ports'
import dots from '@/lib/world-dots.json'

export type Stop = Port & { role: Role; label: string }

const land = dots.map(([x, y]) => `M${x} ${y}h0`).join('')

/** A dotted world with the places the company trades with. It draws no borders, so it takes no side on any. */
export function WorldMap({ stops }: { stops: Stop[] }) {
  const [chosen, setChosen] = useState<string | null>(null)
  const home = stops.find((stop) => stop.role === 'both') ?? stops[0]
  const picked = stops.find((stop) => stop.code === chosen)
  return (
    <div className="map">
      <svg viewBox="0 10 1000 420" role="img" aria-label={`World map marking ${stops.map((s) => s.name).join(', ')}`}>
        <path d={land} className="land" />
        {home && stops.filter((stop) => stop !== home).map((stop) => {
          const lift = Math.min(90, Math.hypot(stop.x - home.x, stop.y - home.y) * 0.35)
          return <path key={stop.code} pathLength={1} className="route" data-on={chosen === stop.code || chosen === home.code || undefined} d={`M${home.x} ${home.y}Q${(home.x + stop.x) / 2} ${(home.y + stop.y) / 2 - lift} ${stop.x} ${stop.y}`} />
        })}
        {stops.map((stop) => (
          <g key={stop.code} className="stop" data-on={chosen === stop.code || undefined} onPointerEnter={() => setChosen(stop.code)} onClick={() => setChosen(stop.code)}>
            <circle cx={stop.x} cy={stop.y} r="16" className="hit" />
            <circle cx={stop.x} cy={stop.y} r="9" className="halo" />
            <circle cx={stop.x} cy={stop.y} r="4" />
          </g>
        ))}
        {picked && (
          <text x={picked.x + (picked.x > 800 ? -14 : 14)} y={picked.y - 12} textAnchor={picked.x > 800 ? 'end' : 'start'}>{picked.name}</text>
        )}
      </svg>
      <ul>
        {stops.map((stop) => (
          <li key={stop.code}>
            <button type="button" aria-pressed={chosen === stop.code} onClick={() => setChosen(chosen === stop.code ? null : stop.code)} onPointerEnter={(e) => e.pointerType === 'mouse' && setChosen(stop.code)}>
              <strong>{stop.name}</strong>
              <span>{stop.country}</span>
              <span>{stop.label}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
