import { sleep } from './mockDb'
import { loadUsers, publicUser, updateUser, checkName, checkPhone } from './userStore'
import { loadOrders } from './orderService'
import { logService } from './logService'
import { CANCELLED, USER_ACTIVE, USER_BLOCKED } from '../utils/constants'

function withStats(user, orders) {
    const own = orders.filter((o) => o.user_id === user.id)
    const paid = own.filter((o) => o.status !== CANCELLED)
    return {
        ...publicUser(user),
        orderCount: own.length,
        totalSpent: paid.reduce((sum, o) => sum + o.total, 0),
    }
}

export const userService = {
    async list() {
        await sleep()
        const orders = loadOrders()
        return loadUsers().map((u) => withStats(u, orders))
    },
    async get(id) {
        await sleep()
        const user = loadUsers().find((u) => u.id === Number(id))
        if (!user) throw new Error('Mijoz topilmadi')
        return withStats(user, loadOrders())
    },
    async update(id, { name, phone }) {
        await sleep()
        const user = updateUser(id, { name: checkName(name), phone: checkPhone(phone) })
        logService.add(`Mijoz ${user.username} ma'lumotlari o'zgartirildi`)
    },
    async block(id, reason) {
        await sleep()
        const clean = String(reason ?? '').trim()
        if (clean.length < 3) throw new Error('Bloklash sababini yozing')
        const user = updateUser(id, { status: USER_BLOCKED, blockReason: clean })
        logService.add(`Mijoz ${user.username} bloklandi. Sabab: ${clean}`)
    },
    async unblock(id) {
        await sleep()
        const user = updateUser(id, { status: USER_ACTIVE, blockReason: '' })
        logService.add(`Mijoz ${user.username} blokdan chiqarildi`)
    },
    async approveReset(id) {
        await sleep()
        const user = updateUser(id, { resetRequestedAt: null, resetApprovedAt: Date.now() })
        logService.add(`Mijoz ${user.username} ga parolni tiklashga ruxsat berildi`)
    },
    async rejectReset(id) {
        await sleep()
        const user = updateUser(id, { resetRequestedAt: null, resetApprovedAt: null })
        logService.add(`Mijoz ${user.username} ning parol so'rovi rad etildi`)
    },
}
