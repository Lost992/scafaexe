import { useAuth } from '../contexts/AuthContext'

export default function usePermission() {
  const { user } = useAuth()

  const hasPermission = (permission) => {
    if (!user || !user.permissions) {
      return false
    }
    
    // If user is admin, allow all permissions
    if (user.role_name === 'admin' || user.role === 'admin') {
      return true
    }

    // Check if user has the specific permission
    return user.permissions.includes(permission)
  }

  const hasAnyPermission = (permissions) => {
    if (!user || !user.permissions) {
      return false
    }

    if (user.role_name === 'admin' || user.role === 'admin') {
      return true
    }

    return permissions.some(permission => user.permissions.includes(permission))
  }

  const hasAllPermissions = (permissions) => {
    if (!user || !user.permissions) {
      return false
    }

    if (user.role_name === 'admin' || user.role === 'admin') {
      return true
    }

    return permissions.every(permission => user.permissions.includes(permission))
  }

  return {
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    isAdmin: user?.role_name === 'admin' || user?.role === 'admin'
  }
}

