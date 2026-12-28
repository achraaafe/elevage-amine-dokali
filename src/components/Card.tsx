import React, { useState, useRef } from 'react'

interface CardProps {
  children: React.ReactNode
  className?: string
  delay?: number
}

export const Card: React.FC<CardProps> = ({ children, className = '', delay = 0 }) => {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
  const [isHovered, setIsHovered] = useState(false)
  const cardRef = useRef<HTMLDivElement>(null)
  const isLite = navigator.hardwareConcurrency <= 4 || 
                 (navigator as any).deviceMemory <= 2 ||
                 window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const isTouch = 'ontouchstart' in window

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isLite || isTouch) return
    const rect = cardRef.current?.getBoundingClientRect()
    if (rect) {
      setMousePos({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      })
    }
  }

  const handleMouseEnter = () => setIsHovered(true)
  const handleMouseLeave = () => setIsHovered(false)

  return (
    <div
      ref={cardRef}
      className={`glass rounded-tile p-6 tile-entrance ${isHovered && !isLite ? 'shadow-lg' : ''} ${className}`}
      style={{
        animationDelay: `${delay}ms`,
        '--mx': `${mousePos.x}px`,
        '--my': `${mousePos.y}px`,
        boxShadow: isHovered && !isLite ? `0 0 30px var(--a)` : undefined,
        transform: isHovered && !isLite && !isTouch ? 'perspective(900px) rotateX(var(--ry, 0deg)) rotateY(var(--rx, 0deg))' : undefined,
      } as React.CSSProperties}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {children}
    </div>
  )
}
