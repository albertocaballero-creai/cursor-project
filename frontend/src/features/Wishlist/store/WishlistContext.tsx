/**
 * Wishlist Context
 * Provides wishlist state and methods throughout the app
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { message } from 'antd'
import type { Product } from '@shared/types'

interface WishlistContextType {
  items: Product[]
  itemCount: number
  addItem: (product: Product) => void
  removeItem: (productId: number) => void
  clearWishlist: () => void
  isInWishlist: (productId: number) => boolean
  toggleItem: (product: Product) => void
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined)

export const useWishlist = () => {
  const context = useContext(WishlistContext)
  if (!context) {
    throw new Error('useWishlist must be used within WishlistProvider')
  }
  return context
}

interface WishlistProviderProps {
  children: React.ReactNode
}

const WISHLIST_STORAGE_KEY = 'ecommerce_wishlist'

export const WishlistProvider: React.FC<WishlistProviderProps> = ({ children }) => {
  const [items, setItems] = useState<Product[]>([])

  // Load wishlist from localStorage on mount
  useEffect(() => {
    try {
      const savedWishlist = localStorage.getItem(WISHLIST_STORAGE_KEY)
      if (savedWishlist) {
        const parsedWishlist = JSON.parse(savedWishlist)
        setItems(parsedWishlist)
      }
    } catch (error) {
      console.error('Error loading wishlist from localStorage:', error)
    }
  }, [])

  // Save wishlist to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(items))
    } catch (error) {
      console.error('Error saving wishlist to localStorage:', error)
    }
  }, [items])

  const addItem = useCallback((product: Product) => {
    setItems((prevItems) => {
      // Check if product already exists
      if (prevItems.some((item) => item.id === product.id)) {
        message.info(`${product.name} is already in your wishlist`)
        return prevItems
      }
      message.success(`${product.name} added to wishlist!`)
      return [...prevItems, product]
    })
  }, [])

  const removeItem = useCallback((productId: number) => {
    setItems((prevItems) => {
      const item = prevItems.find((item) => item.id === productId)
      if (item) {
        message.info(`${item.name} removed from wishlist`)
      }
      return prevItems.filter((item) => item.id !== productId)
    })
  }, [])

  const toggleItem = useCallback((product: Product) => {
    setItems((prevItems) => {
      const exists = prevItems.some((item) => item.id === product.id)
      if (exists) {
        message.info(`${product.name} removed from wishlist`)
        return prevItems.filter((item) => item.id !== product.id)
      } else {
        message.success(`${product.name} added to wishlist!`)
        return [...prevItems, product]
      }
    })
  }, [])

  const clearWishlist = useCallback(() => {
    setItems([])
    message.info('Wishlist cleared')
  }, [])

  const isInWishlist = useCallback(
    (productId: number) => {
      return items.some((item) => item.id === productId)
    },
    [items]
  )

  const itemCount = items.length

  const value: WishlistContextType = {
    items,
    itemCount,
    addItem,
    removeItem,
    clearWishlist,
    isInWishlist,
    toggleItem,
  }

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
}

