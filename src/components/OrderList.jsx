import { Badge } from 'react-bootstrap'
import DataTable from './DataTable'
import { formatDate, formatPrice } from '../utils/format'
import { STATUS_VARIANTS } from '../utils/constants'

const columns = [
    { key: 'id', title: '#' },
    { key: 'created_at', title: 'Sana', render: (o) => formatDate(o.created_at) },
    {
        title: 'Mahsulotlar',
        render: (o) => o.items.map((i) => (
            <div key={i.id}>{i.title} x {i.quantity}</div>
        )),
    },
    { key: 'total', title: 'Jami', render: (o) => formatPrice(o.total) },
    {
        key: 'status',
        title: 'Holat',
        render: (o) => <Badge bg={STATUS_VARIANTS[o.status]}>{o.status}</Badge>,
    },
]

const OrderList = ({ orders }) => (
    <DataTable
        columns={columns}
        rows={orders}
        initialSort={{ key: 'id', dir: 'desc' }}
        emptyText="Buyurtmalar yo'q" />
)
export default OrderList
