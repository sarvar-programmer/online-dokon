import { useEffect, useEffectEvent } from 'react'
import { DB_EVENT } from '../services/mockDb'

export function useDbChange(callback) {
    const onChange = useEffectEvent(callback)

    useEffect(() => {
        const handler = () => onChange()
        window.addEventListener(DB_EVENT, handler)
        window.addEventListener('storage', handler)
        return () => {
            window.removeEventListener(DB_EVENT, handler)
            window.removeEventListener('storage', handler)
        }
    }, [])
}
