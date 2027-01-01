import { createContext, useContext, useEffect, useState } from "react";
import { authService } from "../../services/authService";
import { setActor } from "../../services/logService";
import { useDbChange } from "../../hooks/useDbChange";

const AuthContext = createContext(null)
export function AuthProvider ({children}) {
   const [user, setUser] = useState(() => {
    try {
        return authService.refresh(JSON.parse(localStorage.getItem('user')))
    } catch {
        return null
    }
   })
   useEffect(() => setActor(user), [user])
   useDbChange(() => setUser((prev) => authService.refresh(prev)))

   const startSession = (data) => {
    localStorage.setItem('token', data.token)
    localStorage.setItem('user', JSON.stringify(data.user))
    setUser(data.user)
    return data.user
   }
   const login = async (username, password) => 
    startSession(await authService.login(username, password))
   const register = async (form) =>startSession(await authService.register(form))
   const changePassword = (oldPassword, newPassword) =>
    authService.changePassword(user, oldPassword, newPassword)
   const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
   }
   const value = {
    user,
    isAdmin: user?.role === 'admin',
    login,
    register,
    changePassword,
    logout
   }
   return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
export function useAuth() {
    return useContext(AuthContext)
}
