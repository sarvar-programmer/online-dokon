export const sleep = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms))

export const DB_EVENT = 'mockdb:change'

export function load(key, fallback) {

    try {
     const saved = localStorage.getItem(key)
     return saved !== null ? JSON.parse(saved) : fallback   
    } catch {
        return fallback
    }
}
export function save(key, value) {
    localStorage.setItem(key, JSON.stringify(value))
    window.dispatchEvent(new Event(DB_EVENT))
}
