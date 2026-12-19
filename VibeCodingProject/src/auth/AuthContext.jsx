import { useCallback, useMemo, useState } from 'react'
import { apiRequest } from '../api/client.js'
import { useApiData } from '../hooks/useApiData.js'
import { AuthContext } from './context.js'

export function AuthProvider({ children }) {
  const { data, loading, error, refresh } = useApiData('/api/auth/me')
  const [userOverride, setUserOverride] = useState(undefined)
  const user = userOverride === undefined ? data?.user ?? null : userOverride

  const refreshUser = useCallback(() => {
    setUserOverride(undefined)
    refresh()
  }, [refresh])

  const login = useCallback(async (credentials) => {
    const result = await apiRequest('/api/auth/login', { method: 'POST', body: credentials })
    setUserOverride(result.user)
    return result.user
  }, [])

  const signup = useCallback(async (details) => {
    const result = await apiRequest('/api/auth/signup', { method: 'POST', body: details })
    setUserOverride(result.user)
    return result.user
  }, [])

  const logout = useCallback(async () => {
    await apiRequest('/api/auth/logout', { method: 'POST' })
    setUserOverride(null)
  }, [])

  const updateProfile = useCallback(async (displayName) => {
    const result = await apiRequest('/api/auth/me', {
      method: 'PATCH',
      body: { displayName },
    })
    setUserOverride(result.user)
    return result.user
  }, [])

  const value = useMemo(() => ({
    user,
    loading,
    error,
    refreshUser,
    login,
    signup,
    logout,
    updateProfile,
  }), [user, loading, error, refreshUser, login, signup, logout, updateProfile])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
