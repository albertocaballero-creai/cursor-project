/**
 * Card Component
 * Flexible card component with multiple variants
 */

import React, { forwardRef } from 'react'
import { motion, HTMLMotionProps } from 'framer-motion'
import { designTokens } from '../tokens'

export interface CardProps extends HTMLMotionProps<'div'> {
  variant?: 'default' | 'elevated' | 'outlined' | 'flat'
  padding?: 'none' | 'sm' | 'md' | 'lg'
  hoverable?: boolean
  children: React.ReactNode
}

const Card = forwardRef<HTMLDivElement, CardProps>(
  (
    {
      variant = 'default',
      padding = 'md',
      hoverable = false,
      children,
      className = '',
      ...props
    },
    ref
  ) => {
    const baseStyles = `
      rounded-lg
      transition-all duration-200
      ${hoverable ? 'cursor-pointer' : ''}
    `

    const variantStyles = {
      default: `
        bg-white
        border border-gray-200
        shadow-sm
      `,
      elevated: `
        bg-white
        shadow-md
        ${hoverable ? 'hover:shadow-lg' : ''}
      `,
      outlined: `
        bg-transparent
        border-2 border-gray-300
      `,
      flat: `
        bg-gray-50
      `,
    }

    const paddingStyles = {
      none: '',
      sm: 'p-3',
      md: 'p-4',
      lg: 'p-6',
    }

    const combinedClassName = `
      ${baseStyles}
      ${variantStyles[variant]}
      ${paddingStyles[padding]}
      ${className}
    `.trim().replace(/\s+/g, ' ')

    const motionProps = hoverable
      ? {
          whileHover: { y: -2, scale: 1.01 },
          transition: {
            duration: designTokens.transitions.duration.base,
            easing: designTokens.transitions.easing.easeOut,
          },
        }
      : {}

    return (
      <motion.div
        ref={ref}
        className={combinedClassName}
        {...motionProps}
        {...props}
      >
        {children}
      </motion.div>
    )
  }
)

Card.displayName = 'Card'

export default Card

