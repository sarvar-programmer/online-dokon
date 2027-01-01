import { createContext, useContext, useMemo, useState } from 'react'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import { useDbChange } from '../../hooks/useDbChange'
import { loadProducts } from '../../services/productService.js'
import { salePrice } from '../../utils/format'

const CartContext = createContext(null)
export function CartProvider ({children}) {
    const [saved, setSaved] = useLocalStorage('cart', [])
    const [products, setProducts] = useState(loadProducts)
    useDbChange(() => setProducts(loadProducts()))

    // Savatda faqat id va soni saqlanadi, narx va qoldiq har doim mahsulotdan olinadi
    const items = useMemo(() => saved.flatMap(({ id, quantity }) => {
        const product = products.find((p) => p.id === id)
        if (!product) return []
        const { title, img, stock } = product
        return [{ id, title, img, stock, price: salePrice(product), quantity }]
    }), [saved, products])

    const add = (product, quantity = 1) => {
        const inCart = items.find((i) => i.id === product.id)?.quantity ?? 0
        const stock = products.find((p) => p.id === product.id)?.stock ?? 0
        if (inCart + quantity > stock) return false
        setSaved([
            ...saved.filter((i) => i.id !== product.id),
            { id: product.id, quantity: inCart + quantity },
        ])
        return true
    }
    const remove = (id) => setSaved((prev) => prev.filter((i) => i.id !== id))
    
    const setQuantity = (id, quantity ) => {
        const stock = products.find((p) => p.id === id)?.stock ?? 1
        const next = Math.max(1, Math.min(quantity || 1, stock))
        setSaved((prev) => prev.map((i) => (i.id === id ? { ...i, quantity: next } : i)))
    }
     
    const clear = () => setSaved([])

    const { count, total } = useMemo(() => ({
        count: items.reduce((sum, i) => sum + i.quantity, 0),
        total: items.reduce((sum, i) => sum + i.price * i.quantity, 0),
    }),
    [items]
)

const value = { items, count, total, add, setQuantity, remove, clear }
return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
export function useCart() {
    return useContext(CartContext)
}
