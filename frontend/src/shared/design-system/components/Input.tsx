/**
 * Input Component
 * Accessible input component with validation states
 */

import React, { forwardRef, useState } from 'react'
import { motion, HTMLMotionProps } from 'framer-motion'
import { Eye, EyeOff, AlertCircle, CheckCircle2 } from 'lucide-react'
import { designTokens } from '../tokens'

export interface InputProps extends Omit<HTMLMotionProps<'input'>, 'size'> {
  label?: string
  error?: string
  success?: boolean
  helperText?: string
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
  showPasswordToggle?: boolean
  fullWidth?: boolean
  size?: 'sm' | 'md' | 'lg'
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      success = false,
      helperText,
      leftIcon,
      rightIcon,
      showPasswordToggle = false,
      fullWidth = false,
      size = 'md',
      type = 'text',
      className = '',
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = useState(false)
    const [isFocused, setIsFocused] = useState(false)

    const inputType = showPasswordToggle && type === 'password'
      ? showPassword
        ? 'text'
        : 'password'
      : type

    const hasError = !!error
    const hasSuccess = success && !hasError

    const baseStyles = `
      w-full
      rounded-lg
      border
      transition-all duration-200
      focus:outline-none focus:ring-2 focus:ring-offset-1
      disabled:opacity-50 disabled:cursor-not-allowed
      ${fullWidth ? 'w-full' : ''}
    `

    const stateStyles = hasError
      ? `
        border-red-300
        focus:border-red-500 focus:ring-red-500
        bg-red-50
      `
      : hasSuccess
      ? `
        border-green-300
        focus:border-green-500 focus:ring-green-500
        bg-green-50
      `
      : `
        border-gray-300
        focus:border-blue-500 focus:ring-blue-500
        bg-white
        ${isFocused ? 'border-blue-400' : ''}
      `

    const sizeStyles = {
      sm: 'px-3 py-1.5 text-sm',
      md: 'px-4 py-2 text-base',
      lg: 'px-5 py-3 text-lg',
    }

    const inputClassName = `
      ${baseStyles}
      ${stateStyles}
      ${sizeStyles[size]}
      ${leftIcon ? 'pl-10' : ''}
      ${rightIcon || showPasswordToggle ? 'pr-10' : ''}
      ${className}
    `.trim().replace(/\s+/g, ' ')

    return (
      <div className={fullWidth ? 'w-full' : 'w-full max-w-md'}>
        {label && (
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            {label}
            {props.required && <span className="text-red-500 ml-1">*</span>}
          </label>
        )}

        <div className="relative">
          {leftIcon && (
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
              {leftIcon}
            </div>
          )}

          <motion.input
            ref={ref}
            type={inputType}
            className={inputClassName}
            onFocus={(e) => {
              setIsFocused(true)
              props.onFocus?.(e as any)
            }}
            onBlur={(e) => {
              setIsFocused(false)
              props.onBlur?.(e as any)
            }}
            whileFocus={{ scale: 1.01 }}
            transition={{
              duration: designTokens.transitions.duration.fast,
            }}
            {...props}
          />

          {(rightIcon || showPasswordToggle || hasError || hasSuccess) && (
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex items-center gap-2">
              {hasError && (
                <AlertCircle className="text-red-500" size={20} />
              )}
              {hasSuccess && !hasError && (
                <CheckCircle2 className="text-green-500" size={20} />
              )}
              {showPasswordToggle && type === 'password' && (
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              )}
              {rightIcon && !showPasswordToggle && !hasError && !hasSuccess && (
                <div className="text-gray-400">{rightIcon}</div>
              )}
            </div>
          )}
        </div>

        {(error || helperText) && (
          <motion.p
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            className={`mt-1.5 text-sm ${
              hasError ? 'text-red-600' : 'text-gray-500'
            }`}
          >
            {error || helperText}
          </motion.p>
        )}
      </div>
    )
  }
)

Input.displayName = 'Input'

export default Input

