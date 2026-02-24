import React, { createContext, useContext, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/api'

const AuthContext = createContext()

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    // Check if user is logged in
    const checkAuth = async () => {
      try {
        const token = localStorage.getItem('token')
        if (token) {
          // Verify token with backend
          const response = await api.get('/auth/me')
          const user = response.data.user
          // Ensure user has permissions array
          const userWithPermissions = {
            ...user,
            permissions: user.permissions || []
          }
          setUser(userWithPermissions)
        }
      } catch (error) {
        localStorage.removeItem('token')
        setUser(null)
      } finally {
        setLoading(false)
      }
    }

    checkAuth()
  }, [])

  const login = async (email, password, remember = false) => {
    try {
      const response = await api.post('/auth/login', {
        email,
        password,
        remember
      })
      
      const { token, user } = response.data
      localStorage.setItem('token', token)
      if (remember) {
        localStorage.setItem('remember', 'true')
      }
      
      // Set default auth header
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`
      
      // Ensure user has permissions array
      const userWithPermissions = {
        ...user,
        permissions: user.permissions || []
      }
      
      setUser(userWithPermissions)
      return { success: true }
    } catch (error) {
      let message = 'Login failed'
      if (error.response) {
        if (error.response.status === 401) message = 'Invalid email or password'
        else message = error.response?.data?.message || error.response?.data?.error || message
      } else if (error.code === 'ERR_NETWORK' || !error.response) {
        message = 'Cannot connect to API. Ensure webapp-api is running on port 5000.'
      }
      return { success: false, error: message }
    }
  }

  const register = async (userData) => {
    try {
      const response = await api.post('/auth/register', userData)
      const { token, user } = response.data
      
      localStorage.setItem('token', token)
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`
      
      setUser(user)
      return { success: true }
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Registration failed',
        errors: error.response?.data?.errors || {}
      }
    }
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('remember')
    delete api.defaults.headers.common['Authorization']
    setUser(null)
    navigate('/login')
  }

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!user
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

