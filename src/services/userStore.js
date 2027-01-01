import { load, save } from './mockDb'
import { USER_ACTIVE } from '../utils/constants'

const USERS_KEY = 'mock:users'

export const loadUsers = () => load(USERS_KEY, [])
export const saveUsers = (users) => save(USERS_KEY, users)

export const publicUser = ({ password, ...rest }) => ({ status: USER_ACTIVE, ...rest })

export function updateUser(id, changes) {
    const users = loadUsers()
    if (!users.some((u) => u.id === Number(id))) throw new Error('Mijoz topilmadi')
    const updated = users.map((u) => (u.id === Number(id) ? { ...u, ...changes } : u))
    saveUsers(updated)
    return publicUser(updated.find((u) => u.id === Number(id)))
}

export function checkName(name) {
    const clean = String(name ?? '').trim()
    if (clean.length < 3) throw new Error('Ismingizni kiriting (kamida 3 harf)')
    return clean
}
export function checkPhone(phone) {
    const clean = String(phone ?? '').replace(/\s+/g, '')
    if (!/^\+998\d{9}$/.test(clean)) {
        throw new Error("Telefon +998901234567 ko'rinishida bo'lishi kerak")
    }
    return clean
}
export function checkPassword(password) {
    if (String(password ?? '').length < 6) {
        throw new Error("Parol kamida 6 ta belgidan iborat bo'lishi kerak")
    }
    return password
}
