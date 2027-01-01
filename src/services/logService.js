import { load, save, sleep } from './mockDb'
import { toDbDate } from '../utils/format'

const KEY = 'mock:logs'
const LIMIT = 500
let actor = 'noma\'lum'

export const setActor = (user) => {
    actor = user?.username ?? 'noma\'lum'
}

export const logService = {
    add(action) {
        const logs = load(KEY, [])
        const id = (logs[0]?.id ?? 0) + 1
        const row = { id, at: toDbDate(new Date()), actor, action }
        save(KEY, [row, ...logs].slice(0, LIMIT))
    },
    async list() {
        await sleep(200)
        return load(KEY, [])
    },
}
