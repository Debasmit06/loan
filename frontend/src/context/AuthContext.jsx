import React, { createContext, useState, useContext, useEffect } from 'react'
import axios from 'axios'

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
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (token) {
      // Verify token and set user
      setAuthToken(token)
      loadUser()
    } else {
      setLoading(false)
    }
  }, [])

  const setAuthToken = (token) => {
    if (token) {
      axios.defaults.headers.common['x-auth-token'] = token
      localStorage.setItem('token', token)
    } else {
      delete axios.defaults.headers.common['x-auth-token']
      localStorage.removeItem('token')
    }
  }

  const loadUser = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/auth/user')
      setUser(res.data)
      setIsAuthenticated(true)
    } catch (err) {
      localStorage.removeItem('token')
      setAuthToken(null)
      setIsAuthenticated(false)
      setUser(null)
    }
    setLoading(false)
  }

  const updateUser = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/auth/user')
      setUser(res.data)
    } catch (err) {
      console.error('Error updating user data:', err)
    }
  }

  const login = async (email, password) => {
    const config = {
      headers: {
        'Content-Type': 'application/json'
      }
    }

    const body = JSON.stringify({ email, password })

    try {
      const res = await axios.post('http://localhost:5000/api/auth/login', body, config)
      setAuthToken(res.data.token)
      setUser(res.data.user)
      setIsAuthenticated(true)
      return { success: true }
    } catch (err) {
      return { success: false, error: err.response?.data?.msg || 'Login failed' }
    }
  }

  const register = async (name, email, password) => {
    const config = {
      headers: {
        'Content-Type': 'application/json'
      }
    }

    const body = JSON.stringify({ name, email, password })

    try {
      const res = await axios.post('http://localhost:5000/api/auth/register', body, config)
      setAuthToken(res.data.token)
      await loadUser()
      return { success: true }
    } catch (err) {
      return { success: false, error: err.response?.data?.msg || 'Registration failed' }
    }
  }

  const logout = () => {
    setAuthToken(null)
    setIsAuthenticated(false)
    setUser(null)
  }

  const value = {
    user,
    isAuthenticated,
    loading,
    login,
    register,
    logout,
    updateUser
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}