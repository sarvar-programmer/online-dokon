import { sleep } from "./mockDb";
import { loadUsers, saveUsers, publicUser, updateUser, checkName, checkPhone, checkPassword } from "./userStore";
import { toDbDate } from "../utils/format";
import { USER_ACTIVE, USER_BLOCKED } from "../utils/constants";

const ADMIN = { id: 1, name: 'Admin', username: 'admin', role: 'admin' }
const ADMIN_PASSWORD = 'admin123'
const DAY = 86400000

const findByPhone = (username, phone) => {
    const uname = String(username ?? '').trim().toLowerCase()
    const cleanPhone = checkPhone(phone)
    return loadUsers().find((u) => u.username.toLowerCase() === uname && u.phone === cleanPhone)
}
// Admin ruxsati 24 soat amal qiladi
const isApproved = (user) => !!user?.resetApprovedAt && Date.now() - user.resetApprovedAt < DAY

export const authService = {
    async login(username, password) {
        await sleep()
        const uname = String(username ?? '').trim().toLowerCase()
        if (uname === 'admin' && password === ADMIN_PASSWORD) {
            return { token: 'mock-token', user: ADMIN }
        }
        const found = loadUsers().find((u) => u.username.toLowerCase() === uname && u.password === password)
        if (!found) throw new Error("Login yoki parol noto'g'ri")
        if (found.status === USER_BLOCKED) {
            throw new Error(`Akkauntingiz bloklangan. Sabab: ${found.blockReason}`)
        }
        return { token: `mock-token-${found.id}`, user: publicUser(found) }
    },
    async register({ name, username, phone, password }) {
        await sleep()
        const cleanName = checkName(name)
        const cleanUsername = String(username ?? '').trim()
        if (!/^[a-zA-Z0-9]{3,20}$/.test(cleanUsername)) {
            throw new Error("Login 3-20 ta harf, raqamdan iborat bolsin")
        }
        const cleanPhone = checkPhone(phone)
        checkPassword(password)

        const list = loadUsers()
        const uname = cleanUsername.toLowerCase()
        const taken = uname === 'admin' || list.some((u) => u.username.toLowerCase() === uname)
        if (taken) throw new Error('Bu login band, boshqasini tanlang')

        const user = {
            id: Math.max(1, ...list.map((u) => u.id)) + 1,
            name: cleanName,
            username: cleanUsername,
            phone: cleanPhone,
            password,
            role: 'customer',
            status: USER_ACTIVE,
            created_at: toDbDate(new Date()),
        }
        saveUsers([...list, user])
        return { token: `mock-token-${user.id}`, user: publicUser(user) }
    },
    // Saqlangan sessiya hali ham yaroqlimi: bloklangan yoki yo'q foydalanuvchi uchun null
    refresh(user) {
        if (!user) return null
        if (user.role === 'admin') return ADMIN
        const found = loadUsers().find((u) => u.id === user.id)
        return found && found.status !== USER_BLOCKED ? publicUser(found) : null
    },
    async changePassword(user, oldPassword, newPassword) {
        await sleep()
        const current = loadUsers().find((u) => u.id === user.id)?.password
        if (oldPassword !== current) throw new Error("Hozirgi parol noto'g'ri")
        checkPassword(newPassword)
        if (newPassword === oldPassword) throw new Error('Yangi parol eskisidan farq qilsin')
        updateUser(user.id, { password: newPassword })
    },
    // true: admin ruxsat bergan, yangi parol qo'yish mumkin. false: so'rov adminga yuborildi
    async requestReset(username, phone) {
        await sleep()
        const found = findByPhone(username, phone)
        if (isApproved(found)) return true
        if (found) updateUser(found.id, { resetRequestedAt: toDbDate(new Date()), resetApprovedAt: null })
        return false
    },
    async completeReset(username, phone, newPassword) {
        await sleep()
        const found = findByPhone(username, phone)
        if (!isApproved(found)) throw new Error("Admin ruxsati yo'q yoki muddati o'tgan")
        checkPassword(newPassword)
        updateUser(found.id, { password: newPassword, resetApprovedAt: null })
    },
}
