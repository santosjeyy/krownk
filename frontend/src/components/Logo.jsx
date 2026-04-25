import React from 'react'

export function CrownSvg({ size = 28, color = '#F5C518' }) {
  const h = size * 0.72
  return (
    <svg width={size} height={h} viewBox="0 0 48 34" fill="none" xmlns="http://www.w3.org/2000/svg">
      <polygon
        points="4,30 4,12 14,22 24,4 34,22 44,12 44,30"
        fill="none"
        stroke={color}
        strokeWidth="2.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <rect x="4" y="30" width="40" height="4" rx="1" fill={color} />
      <circle cx="4" cy="12" r="2.5" fill={color} />
      <circle cx="24" cy="4" r="2.5" fill={color} />
      <circle cx="44" cy="12" r="2.5" fill={color} />
    </svg>
  )
}

export function Logo({ size = 'sm', linkTo = '/' }) {
  const isLg = size === 'lg'
  return (
    <a href={linkTo} className="logo-wrap" style={{ textDecoration: 'none' }}>
      <CrownSvg size={isLg ? 48 : 28} />
      <span className={`logo-text ${isLg ? 'lg' : ''}`}>KR&#216;WNK</span>
      <span className="logo-sub">Crown The Streets</span>
    </a>
  )
}
