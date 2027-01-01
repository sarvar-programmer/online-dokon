import { load, save, sleep } from './mockDb'
import { loadProducts, saveProducts } from './productService'
import { logService } from './logService'
import { DEFAULT_CATEGORY } from '../utils/constants'

const KEY = 'mock:categories'

function loadCategories() {
    const used = loadProducts().map((p) => p.category)
    return [...new Set([DEFAULT_CATEGORY, ...load(KEY, []), ...used])]
}

function checkCategory(name, others) {
    const clean = String(name ?? '').trim()
    if (clean.length < 2) throw new Error("Kategoriya nomi kamida 2 ta belgi bo'lsin")
    if (others.some((c) => c.toLowerCase() === clean.toLowerCase())) {
        throw new Error('Bunday kategoriya bor')
    }
    return clean
}

export const categoryService = {
    async list() {
        await sleep(200)
        const products = loadProducts()
        return loadCategories()
            .map((name) => ({ name, count: products.filter((p) => p.category === name).length }))
            .sort((a, b) => a.name.localeCompare(b.name))
    },
    async create(name) {
        await sleep(200)
        const categories = loadCategories()
        const clean = checkCategory(name, categories)
        save(KEY, [...categories, clean])
        logService.add(`"${clean}" kategoriyasi qo'shildi`)
    },
    async rename(oldName, newName) {
        await sleep(200)
        const categories = loadCategories()
        const clean = checkCategory(newName, categories.filter((c) => c !== oldName))
        save(KEY, categories.map((c) => (c === oldName ? clean : c)))
        saveProducts(loadProducts().map((p) => (p.category === oldName ? { ...p, category: clean } : p)))
        logService.add(`"${oldName}" kategoriyasi "${clean}" deb o'zgartirildi`)
    },
    async remove(name) {
        await sleep(200)
        if (loadProducts().some((p) => p.category === name)) {
            throw new Error("Ichida mahsulot bor kategoriyani o'chirib bo'lmaydi")
        }
        save(KEY, loadCategories().filter((c) => c !== name))
        logService.add(`"${name}" kategoriyasi o'chirildi`)
    },
}
