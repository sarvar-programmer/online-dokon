import { toDbDate, salePrice } from '../utils/format';
import { CANCELLED, ORDER_STATUS, USER_BLOCKED } from '../utils/constants.js';
import { load, save, sleep } from './mockDb.js';
import { loadProducts, saveProducts } from './productService.js';
import { loadUsers, checkPhone } from './userStore.js';
import { logService } from './logService.js';

const KEY = 'mock:orders'
// Eski namuna buyurtmalar: raqami 1-8 va mijozga bog'lanmagan
const isSample = (o) => o.id <= 8 && !o.user_id
export const loadOrders = () => load(KEY, []).filter((o) => !isSample(o))

// sign = -1: ombordan olish, sign = 1: omborga qaytarish
function moveStock(items, sign) {
    const products = loadProducts()
    for (const item of items) {
        const product = products.find((p) => p.id === item.product_id)
        if (!product) continue
        if (product.stock + sign * item.quantity < 0) {
            throw new Error(`"${product.title}" omborda yetarli emas (qoldiq: ${product.stock})`)
        }
        product.stock += sign * item.quantity
    }
    saveProducts(products)
}

export const orderService = {
    async create({ userId, name, phone, address, items }) {
        await sleep()
        const user = loadUsers().find((u) => u.id === userId)
        if (!user || user.status === USER_BLOCKED) throw new Error("Buyurtma berish uchun tizimga qayta kiring")
        if (String(name ?? '').trim().length < 2) throw new Error("Ism kiriting")
        const cleanPhone = checkPhone(phone)
        if (!items.length) throw new Error("Savat bo'sh")

        const products = loadProducts()
        const lines = items.map(({ productId, quantity }) => {
            const product = products.find((p) => p.id === Number(productId))
            if (!product) throw new Error(`Mahsulot topilmadi (id: ${productId})`)
            return { product, price: salePrice(product), quantity: Number(quantity) }
        })
        const list = loadOrders()
        const id = Math.max(0, ...list.map((o) => o.id)) + 1
        const order = {
            id,
            user_id: userId,
            customer_name: name.trim(),
            phone: cleanPhone,
            address: String(address ?? '').trim(),
            total: lines.reduce((sum, l) => sum + l.price * l.quantity, 0),
            status: 'yangi',
            created_at: toDbDate(new Date()),
            items: lines.map((l, i) => ({
                id: id * 10 + i,
                product_id: l.product.id,
                title: l.product.title,
                price: l.price,
                quantity: l.quantity
            })),
        }
        moveStock(order.items, -1)
        save(KEY, [order, ...list])
        return { id: order.id, total: order.total }
    },
    async list({ status = '', userId = null } = {}) {
        await sleep()
        return loadOrders()
            .filter((o) => !status || o.status === status)
            .filter((o) => userId === null || o.user_id === Number(userId))
            .sort((a, b) => b.id - a.id)
    },
    async setStatus(id, status) {
        await sleep(200)
        if (!ORDER_STATUS.includes(status)) throw new Error("Holat noto'g'ri")
        const order = loadOrders().find((o) => o.id === Number(id))
        if (!order) throw new Error('Buyurtma topilmadi')
        if (order.status === status) return order

        if (status === CANCELLED) moveStock(order.items, 1)
        else if (order.status === CANCELLED) moveStock(order.items, -1)

        const updated = { ...order, status }
        save(KEY, loadOrders().map((o) => (o.id === order.id ? updated : o)))
        logService.add(`Buyurtma #${order.id}: "${order.status}" → "${status}"`)
        return updated
    },
}
