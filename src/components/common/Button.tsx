import { motion } from 'framer-motion'
import type { ReactNode, ButtonHTMLAttributes } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'gradient'
  size?: 'sm' | 'md' | 'lg'
  children: ReactNode
  fullWidth?: boolean
}

const variantClasses: Record<string, string> = {
  primary: 'bg-gradient-to-r from-primary to-primary-container text-on-primary shadow-xl shadow-primary/30',
  secondary: 'bg-surface-container-high hover:bg-surface-container-highest text-on-surface',
  ghost: 'bg-transparent hover:bg-surface-container-low text-on-surface-variant',
  danger: 'bg-error hover:bg-error/90 text-on-error',
  gradient: 'bg-gradient-to-r from-primary to-secondary text-white shadow-xl shadow-primary/30',
}

const sizeClasses: Record<string, string> = {
  sm: 'px-4 py-1.5 text-sm',
  md: 'px-6 py-2.5 text-base',
  lg: 'px-8 py-3.5 text-lg',
}

export default function Button({
  variant = 'primary',
  size = 'md',
  children,
  fullWidth,
  className = '',
  disabled,
  type,
  onClick,
}: ButtonProps) {
  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      className={`
        rounded-full font-semibold transition-all duration-200
        disabled:opacity-50 disabled:cursor-not-allowed
        ${variantClasses[variant]}
        ${sizeClasses[size]}
        ${fullWidth ? 'w-full' : ''}
        ${className}
      `}
      disabled={disabled}
      type={type}
      onClick={onClick}
    >
      {children}
    </motion.button>
  )
}
