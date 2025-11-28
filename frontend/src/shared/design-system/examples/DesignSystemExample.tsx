/**
 * Design System Example
 * Comprehensive example showcasing all design system components
 */

import React, { useState } from 'react'
import { Button, Card, Input } from '../components'
import { ShoppingCart, Heart, User, Search, Mail, Lock } from 'lucide-react'
import { designTokens } from '../tokens'

export const DesignSystemExample: React.FC = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async () => {
    setIsLoading(true)
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 2000))
    setIsLoading(false)
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1
            className="text-4xl font-bold mb-4"
            style={{ color: designTokens.colors.text.primary }}
          >
            Design System Showcase
          </h1>
          <p
            className="text-lg"
            style={{ color: designTokens.colors.text.secondary }}
          >
            Componentes optimizados con TypeScript, Tailwind CSS y Framer Motion
          </p>
        </div>

        {/* Color Palette */}
        <section className="mb-16">
          <h2 className="text-2xl font-semibold mb-6">Color Palette</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {Object.entries(designTokens.colors.primary).map(([key, value]) => (
              <div key={key} className="text-center">
                <div
                  className="w-full h-20 rounded-lg mb-2 shadow-sm"
                  style={{ backgroundColor: value }}
                />
                <p className="text-xs font-medium text-gray-600">{key}</p>
                <p className="text-xs text-gray-400">{value}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Buttons */}
        <section className="mb-16">
          <h2 className="text-2xl font-semibold mb-6">Buttons</h2>
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium mb-4">Variants</h3>
              <div className="flex flex-wrap gap-4">
                <Button variant="primary">Primary</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="danger">Danger</Button>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-medium mb-4">Sizes</h3>
              <div className="flex flex-wrap items-center gap-4">
                <Button size="sm">Small</Button>
                <Button size="md">Medium</Button>
                <Button size="lg">Large</Button>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-medium mb-4">With Icons</h3>
              <div className="flex flex-wrap gap-4">
                <Button leftIcon={<ShoppingCart size={18} />}>
                  Add to Cart
                </Button>
                <Button
                  variant="outline"
                  rightIcon={<Heart size={18} />}
                >
                  Add to Wishlist
                </Button>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-medium mb-4">States</h3>
              <div className="flex flex-wrap gap-4">
                <Button isLoading={isLoading} onClick={handleSubmit}>
                  {isLoading ? 'Loading...' : 'Submit'}
                </Button>
                <Button disabled>Disabled</Button>
              </div>
            </div>
          </div>
        </section>

        {/* Cards */}
        <section className="mb-16">
          <h2 className="text-2xl font-semibold mb-6">Cards</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card variant="default" padding="lg">
              <h3 className="text-xl font-semibold mb-2">Default Card</h3>
              <p className="text-gray-600">
                This is a default card with standard styling and padding.
              </p>
            </Card>

            <Card variant="elevated" padding="lg" hoverable>
              <h3 className="text-xl font-semibold mb-2">Elevated Card</h3>
              <p className="text-gray-600">
                This card has elevation and hover effects. Hover to see the
                animation.
              </p>
            </Card>

            <Card variant="outlined" padding="lg">
              <h3 className="text-xl font-semibold mb-2">Outlined Card</h3>
              <p className="text-gray-600">
                This card has a border outline instead of shadow.
              </p>
            </Card>

            <Card variant="flat" padding="lg">
              <h3 className="text-xl font-semibold mb-2">Flat Card</h3>
              <p className="text-gray-600">
                This card has a flat background with no shadow or border.
              </p>
            </Card>
          </div>
        </section>

        {/* Inputs */}
        <section className="mb-16">
          <h2 className="text-2xl font-semibold mb-6">Inputs</h2>
          <div className="max-w-2xl space-y-6">
            <Input
              label="Email Address"
              type="email"
              placeholder="you@example.com"
              leftIcon={<Mail size={20} />}
              helperText="We'll never share your email"
            />

            <Input
              label="Password"
              type="password"
              placeholder="Enter your password"
              leftIcon={<Lock size={20} />}
              showPasswordToggle
              helperText="Must be at least 8 characters"
            />

            <Input
              label="Search"
              type="text"
              placeholder="Search products..."
              leftIcon={<Search size={20} />}
              success
              helperText="Great! This field is valid"
            />

            <Input
              label="Email with Error"
              type="email"
              placeholder="invalid-email"
              leftIcon={<Mail size={20} />}
              error="Please enter a valid email address"
            />
          </div>
        </section>

        {/* Typography */}
        <section className="mb-16">
          <h2 className="text-2xl font-semibold mb-6">Typography</h2>
          <div className="space-y-4">
            <h1 className="text-6xl font-black">Heading 1</h1>
            <h2 className="text-5xl font-bold">Heading 2</h2>
            <h3 className="text-4xl font-bold">Heading 3</h3>
            <h4 className="text-3xl font-semibold">Heading 4</h4>
            <h5 className="text-2xl font-semibold">Heading 5</h5>
            <h6 className="text-xl font-medium">Heading 6</h6>
            <p className="text-base">
              Body text - Lorem ipsum dolor sit amet, consectetur adipiscing
              elit.
            </p>
            <p className="text-sm text-gray-600">
              Small text - Used for captions and secondary information.
            </p>
          </div>
        </section>

        {/* Spacing Scale */}
        <section className="mb-16">
          <h2 className="text-2xl font-semibold mb-6">Spacing Scale</h2>
          <div className="space-y-2">
            {Object.entries(designTokens.spacing)
              .filter(([key]) => ['1', '2', '4', '8', '16', '32'].includes(key))
              .map(([key, value]) => (
                <div key={key} className="flex items-center gap-4">
                  <div
                    className="bg-blue-500"
                    style={{ width: value, height: '20px' }}
                  />
                  <span className="text-sm font-mono">
                    {key} = {value}
                  </span>
                </div>
              ))}
          </div>
        </section>
      </div>
    </div>
  )
}

export default DesignSystemExample

