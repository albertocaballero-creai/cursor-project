/**
 * Component Generator
 * Generates React components from mockup analysis
 */

import React from 'react'
import type { ComponentMeta, DesignTokens } from '../../../types/design'
import { Button, Card, Input } from '../components'

interface ComponentGeneratorProps {
  component: ComponentMeta
  designTokens: DesignTokens
}

/**
 * Generates a React component from component metadata
 */
export function generateComponent(
  component: ComponentMeta,
  designTokens: DesignTokens
): React.ReactElement {
  switch (component.type) {
    case 'button':
      return generateButton(component, designTokens)
    case 'card':
      return generateCard(component, designTokens)
    case 'input':
      return generateInput(component, designTokens)
    case 'container':
      return generateContainer(component, designTokens)
    default:
      return generateGenericComponent(component, designTokens)
  }
}

function generateButton(component: ComponentMeta, tokens: DesignTokens) {
  const { styling, properties } = component

  const variant = properties?.variant || 'primary'
  const size = properties?.size || 'md'
  const isLoading = properties?.isLoading || false

  return (
    <Button
      key={component.id}
      variant={variant}
      size={size}
      isLoading={isLoading}
      style={{
        backgroundColor: styling.backgroundColor,
        color: styling.color,
        borderRadius: styling.borderRadius,
        padding: styling.padding,
        margin: styling.margin,
      }}
    >
      {properties?.children || properties?.text || 'Button'}
    </Button>
  )
}

function generateCard(component: ComponentMeta, tokens: DesignTokens) {
  const { styling, properties, children } = component

  const variant = properties?.variant || 'default'
  const padding = properties?.padding || 'md'
  const hoverable = properties?.hoverable || false

  return (
    <Card
      key={component.id}
      variant={variant}
      padding={padding}
      hoverable={hoverable}
      style={{
        backgroundColor: styling.backgroundColor,
        borderRadius: styling.borderRadius,
        margin: styling.margin,
        boxShadow: styling.boxShadow,
      }}
    >
      {children
        ? children.map((child) => generateComponent(child, tokens))
        : properties?.children || 'Card Content'}
    </Card>
  )
}

function generateInput(component: ComponentMeta, tokens: DesignTokens) {
  const { styling, properties } = component

  return (
    <Input
      key={component.id}
      label={properties?.label}
      error={properties?.error}
      success={properties?.success}
      helperText={properties?.helperText}
      placeholder={properties?.placeholder}
      type={properties?.type || 'text'}
      style={{
        borderRadius: styling.borderRadius,
        margin: styling.margin,
      }}
    />
  )
}

function generateContainer(component: ComponentMeta, tokens: DesignTokens) {
  const { styling, properties, children } = component

  const className = `
    ${styling.display === 'flex' ? 'flex' : ''}
    ${styling.flexDirection === 'column' ? 'flex-col' : ''}
    ${styling.alignItems === 'center' ? 'items-center' : ''}
    ${styling.justifyContent === 'center' ? 'justify-center' : ''}
    ${styling.gap ? `gap-${styling.gap}` : ''}
  `.trim()

  return (
    <div
      key={component.id}
      className={className}
      style={{
        backgroundColor: styling.backgroundColor,
        padding: styling.padding,
        margin: styling.margin,
        borderRadius: styling.borderRadius,
        gap: styling.gap,
        display: styling.display,
        flexDirection: styling.flexDirection,
        alignItems: styling.alignItems,
        justifyContent: styling.justifyContent,
      }}
    >
      {children
        ? children.map((child) => generateComponent(child, tokens))
        : properties?.children}
    </div>
  )
}

function generateGenericComponent(component: ComponentMeta, tokens: DesignTokens) {
  const { styling, properties, children } = component

  return (
    <div
      key={component.id}
      style={{
        backgroundColor: styling.backgroundColor,
        color: styling.color,
        fontSize: styling.fontSize,
        fontWeight: styling.fontWeight,
        padding: styling.padding,
        margin: styling.margin,
        borderRadius: styling.borderRadius,
        border: styling.border,
        boxShadow: styling.boxShadow,
        display: styling.display,
        flexDirection: styling.flexDirection,
        alignItems: styling.alignItems,
        justifyContent: styling.justifyContent,
        gap: styling.gap,
      }}
    >
      {children
        ? children.map((child) => generateComponent(child, tokens))
        : properties?.text || properties?.children || component.name}
    </div>
  )
}

