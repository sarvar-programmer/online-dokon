import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert, Badge, Button, Form, Spinner } from 'react-bootstrap'
import { userService } from '../../../services/userService'
import { useDbChange } from '../../../hooks/useDbChange'
import { formatDate, formatPhone, formatPrice } from '../../../utils/format'
import { USER_BLOCKED } from '../../../utils/constants'
import { downloadCsv } from '../../../utils/csv'
import DataTable from '../../DataTable'

const CSV_COLUMNS = [
    { title: 'Ism', value: (u) => u.name },
    { title: 'Login', value: (u) => u.username },
    { title: 'Telefon', value: (u) => formatPhone(u.phone) },
    { title: "Ro'yxatdan o'tgan", value: (u) => formatDate(u.created_at) },
    { title: 'Buyurtmalar', value: (u) => u.orderCount },
    { title: 'Jami xarid', value: (u) => u.totalSpent },
    { title: 'Holat', value: (u) => u.status },
]

const columns = [
    { key: 'name', title: 'Ism', render: (u) => <Link to={`/admin/customers/${u.id}`}>{u.name}</Link> },
    { key: 'username', title: 'Login' },
    { key: 'phone', title: 'Telefon', render: (u) => formatPhone(u.phone) },
    { key: 'created_at', title: "Ro'yxatdan o'tgan", render: (u) => formatDate(u.created_at) },
    { key: 'orderCount', title: 'Buyurtmalar' },
    { key: 'totalSpent', title: 'Jami xarid', render: (u) => formatPrice(u.totalSpent) },
    {
        key: 'status',
        title: 'Holat',
        render: (u) => (
            <>
                <Badge bg={u.status === USER_BLOCKED ? 'danger' : 'success'}>{u.status}</Badge>{' '}
                {u.resetRequestedAt && <Badge bg="warning" text="dark">parol so'ragan</Badge>}
            </>
        ),
    },
]

const AdminCustomers = () => {
    const [users, setUsers] = useState([])
    const [q, setQ] = useState('')
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const load = () =>
        userService
            .list()
            .then(setUsers)
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false))
    useEffect(() => {
        load()
    }, [])
    useDbChange(load)

    const text = q.trim().toLowerCase()
    const visible = users.filter((u) =>
        [u.name, u.username, u.phone, formatPhone(u.phone)].some((v) => v.toLowerCase().includes(text)))

    if (loading) return <Spinner animation="border" />
    return (
        <>
            <h3 className="mb-3">Mijozlar</h3>
            {error && <Alert variant="danger">{error}</Alert>}
            <div className="d-flex flex-wrap gap-2 mb-3">
                <Form.Control placeholder="Ism, login yoki telefon..." value={q}
                    onChange={(e) => setQ(e.target.value)} style={{ maxWidth: 300 }} />
                <Button variant="outline-success" disabled={visible.length === 0}
                    onClick={() => downloadCsv('mijozlar.csv', CSV_COLUMNS, visible)}>
                    CSV yuklash
                </Button>
            </div>
            <DataTable
                columns={columns}
                rows={visible}
                initialSort={{ key: 'created_at', dir: 'desc' }}
                emptyText="Mijoz topilmadi" />
        </>
    )
}
export default AdminCustomers
