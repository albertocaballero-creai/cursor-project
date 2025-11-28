/**
 * Button Component
 * Optimized button component with multiple variants and states
 */

import React, { forwardRef } from 'react'
import { motion, HTMLMotionProps } from 'framer-motion'
import { Loader2 } from 'lucide-react'
import { designTokens } from '../tokens'

export interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'size'> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  isLoading?: boolean
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
  fullWidth?: boolean
  children: React.ReactNode
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      isLoading = false,
      leftIcon,
      rightIcon,
      fullWidth = false,
      disabled,
      children,
      className = '',
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || isLoading

    const baseStyles = `
      inline-flex items-center justify-center
      font-medium
      rounded-lg
      transition-all duration-200
      focus:outline-none focus:ring-2 focus:ring-offset-2
      disabled:opacity-50 disabled:cursor-not-allowed
      ${fullWidth ? 'w-full' : ''}
    `

    const variantStyles = {
      primary: `
        bg-blue-600 text-white
        hover:bg-blue-700
        active:bg-blue-800
        focus:ring-blue-500
        shadow-md hover:shadow-lg
      `,
      secondary: `
        bg-purple-600 text-white
        hover:bg-purple-700
        active:bg-purple-800
        focus:ring-purple-500
        shadow-md hover:shadow-lg
      `,
      outline: `
        border-2 border-blue-600 text-blue-600
        hover:bg-blue-50
        active:bg-blue-100
        focus:ring-blue-500
        bg-transparent
      `,
      ghost: `
        text-blue-600
        hover:bg-blue-50
        active:bg-blue-100
        focus:ring-blue-500
        bg-transparent
      `,
      danger: `
        bg-red-600 text-white
        hover:bg-red-700
        active:bg-red-800
        focus:ring-red-500
        shadow-md hover:shadow-lg
      `,
    }

    const sizeStyles = {
      sm: 'px-3 py-1.5 text-sm gap-1.5',
      md: 'px-4 py-2 text-base gap-2',
      lg: 'px-6 py-3 text-lg gap-2.5',
    }

    const combinedClassName = `
      ${baseStyles}
      ${variantStyles[variant]}
      ${sizeStyles[size]}
      ${className}
    `.trim().replace(/\s+/g, ' ')

    return (
      <motion.button
        ref={ref}
        className={combinedClassName}
        disabled={isDisabled}
        whileHover={!isDisabled ? { scale: 1.02 } : {}}
        whileTap={!isDisabled ? { scale: 0.98 } : {}}
        transition={{
          duration: designTokens.transitions.duration.fast,
          easing: designTokens.transitions.easing.easeOut,
        }}
        {...props}
      >
        {isLoading ? (
          <>
            <Loader2 className="animate-spin" size={size === 'sm' ? 16 : size === 'md' ? 18 : 20} />
            <span className="sr-only">Loading...</span>
          </>
        ) : (
          <>
            {leftIcon && <span className="flex-shrink-0">{leftIcon}</span>}
            <span>{children}</span>
            {rightIcon && <span className="flex-shrink-0">{rightIcon}</span>}
          </>
        )}
      </motion.button>
    )
  }
)

Button.displayName = 'Button'

export default Button

