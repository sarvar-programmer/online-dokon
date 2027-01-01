// 3500000 ->"3 500 000 so'm"
export function formatPrice(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')+" so'm"
};
export function formatDate(s) {
    if (!s) return '—'
    return new Date(s.replace(' ', 'T') + 'Z').toLocaleString('uz-UZ')
};
export function toDbDate(date) {
    return date.toISOString().slice(0, 19).replace('T', ' ')
};
// '2026-12-31 20:30:00' (UTC) -> '2027-01-01' (mahalliy kun)
export function dayKey(s) {
    const d = new Date(s.replace(' ', 'T') + 'Z')
    const two = (n) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`
}
export function shortNumber(v) {
    if (v >= 1e6) return `${+(v / 1e6).toFixed(1)} mln`
    if (v >= 1e3) return `${Math.round(v / 1e3)} ming`
    return String(v)
}
// '+998901234567' -> '+998 90 123 45 67'
export function formatPhone(phone) {
    return String(phone ?? '').replace(/^(\+998)(\d{2})(\d{3})(\d{2})(\d{2})$/, '$1 $2 $3 $4 $5')
}
// chegirma hisobga olingan narx
export function salePrice({ price, discount = 0 }) {
    return Math.round(price * (100 - discount) / 100)
}
