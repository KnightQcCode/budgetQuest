import type { ReactNode } from 'react'

interface CardProps {
  children: ReactNode
  className?: string
  onClick?: () => void
}

export default function Card({ children, className = '', onClick }: CardProps) {
  return (
    <div
      onClick={onClick}
      className={`
        bg-surface-container-lowest rounded-xl p-5
        shadow-[0_32px_64px_rgba(17,0,115,0.04)]
        ${onClick ? 'cursor-pointer hover:bg-surface-container-low transition-colors' : ''}
        ${className}
      `}
    >
      {children}
    </div>
  )
}
