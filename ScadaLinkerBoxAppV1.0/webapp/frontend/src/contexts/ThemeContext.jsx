import React, { createContext, useContext, useState, useEffect } from 'react'

const ThemeContext = createContext()

export const useTheme = () => {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return context
}

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    // Check localStorage first, then system preference, default to 'light'
    const savedTheme = localStorage.getItem('theme')
    if (savedTheme) {
      return savedTheme
    }
    // Check system preference
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark'
    }
    return 'light'
  })

  useEffect(() => {
    // Apply theme to document
    const root = document.documentElement
    const body = document.body
    
    root.setAttribute('data-theme', theme)
    
    // Remove all theme classes first
    body.classList.remove('dark-theme', 'light-theme')
    
    // Add appropriate theme class
    if (theme === 'dark') {
      body.classList.add('dark-theme')
      body.style.backgroundColor = '#1a1a1a'
      body.style.color = '#e5e5e5'
    } else {
      body.classList.add('light-theme')
      body.style.backgroundColor = '#f2f2f6'
      body.style.color = 'rgba(0, 0, 0, 0.7)'
    }
    
    // Force re-render of all elements by triggering a repaint
    setTimeout(() => {
      const event = new Event('themechange')
      window.dispatchEvent(event)
    }, 0)
    
    // Save to localStorage
    localStorage.setItem('theme', theme)
  }, [theme])

  const toggleTheme = () => {
    setTheme(prevTheme => prevTheme === 'light' ? 'dark' : 'light')
  }

  const value = {
    theme,
    toggleTheme,
    isDark: theme === 'dark',
    isLight: theme === 'light'
  }

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  )
}

