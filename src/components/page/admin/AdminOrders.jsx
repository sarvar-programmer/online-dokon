import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Spinner, Alert, Form, Button, Modal, Badge } from "react-bootstrap";
import { orderService } from "../../../services/orderService";
import { useAlert } from "../../context/AlertContext";
import { ORDER_STATUS, STATUS_VARIANTS } from "../../../utils/constants";
import { formatPrice, formatDate, formatPhone } from "../../../utils/format";
import { downloadCsv } from "../../../utils/csv";
import DataTable from "../../DataTable";

const CSV_COLUMNS = [
    { title: 'Raqam', value: (o) => o.id },
    { title: 'Sana', value: (o) => formatDate(o.created_at) },
    { title: 'Mijoz', value: (o) => o.customer_name },
    { title: 'Telefon', value: (o) => formatPhone(o.phone) },
    { title: 'Manzil', value: (o) => o.address },
    { title: 'Mahsulotlar', value: (o) => o.items.map((i) => `${i.title} x ${i.quantity}`).join(', ') },
    { title: 'Jami', value: (o) => o.total },
    { title: 'Holat', value: (o) => o.status },
]
const AdminOrders = () => {
    const alert = useAlert()
    const [orders, setOrders] = useState([])
    const [filter, setFilter] = useState('')
    const [q, setQ] = useState('')
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [selected, setSelected] = useState(null)

    const load = () =>
        orderService
            .list()
            .then((data) => {
                setOrders(data)
                setError('')
            })
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false))
    useEffect(() => {
        load()
    }, [])
    const handleRefresh = () => {
        setLoading(true)
        load()
    }

    const text = q.trim().toLowerCase()
    const visible = orders
        .filter((o) => !filter || o.status === filter)
        .filter((o) => [`#${o.id}`, o.customer_name, o.phone, formatPhone(o.phone)]
            .some((v) => v.toLowerCase().includes(text)))

    const changeStatus = async (order, status) => {
        try {
            const update = await orderService.setStatus(order.id, status)
            setOrders((prev) => prev.map((o) => (o.id === order.id ? update : o)))
            alert.success(`Buyurtma #${order.id}: ${status}`)
        } catch (err) {
            alert.error(err.message)
        }
    }
    const columns = [
        { key: 'id', title: '#' },
        { key: 'created_at', title: 'Sana', render: (o) => formatDate(o.created_at) },
        { key: 'customer_name', title: 'Mijoz' },
        { key: 'total', title: 'Jami', render: (o) => formatPrice(o.total) },
        { 
            key: 'status', 
            title: 'Holat',
            render: (o) => (
                <Form.Select 
                size="sm"
                style={{ minWidth: 150 }}
                value={o.status}
                onChange={(e) => changeStatus(o, e.target.value)}>
                    {ORDER_STATUS.map((s) => (
                        <option key={s} value={s}>{s}</option>
                    ))}
                </Form.Select>
            ),   
        },
        {
            title: '',
            render: (o) => (
                <Button size="sm" variant="outline-secondary" onClick={() => setSelected(o)}>
                    Ko'rish
                </Button>
            )
        }
    ]
    return (
      <>
       <h3 className="mb-3">Buyurtmalar</h3>
       <div className="d-flex flex-wrap gap-2 mb-3">
            <Form.Control placeholder="#raqam, ism yoki telefon..." value={q}
                onChange={(e) => setQ(e.target.value)} style={{ maxWidth: 250 }} />
            <Form.Select value={filter} onChange={(e) => setFilter(e.target.value)} style={{ maxWidth : 250 }}>
                <option value="">Hamma holat</option>
                {ORDER_STATUS.map((s) => (
                   <option key={s} value={s}>{s}</option> 
                ))}
            </Form.Select>
            <Button variant="outline-secondary" onClick={handleRefresh}>Yangilash</Button>
            <Button variant="outline-success" disabled={visible.length === 0}
                onClick={() => downloadCsv('buyurtmalar.csv', CSV_COLUMNS, visible)}>
                CSV yuklash
            </Button>
        </div>

        {error && <Alert variant="danger">{error}</Alert>}
        {loading ? (
            <Spinner animation="border"/>
        ) : (
            <DataTable
            columns={columns}
            rows={visible}
            initialSort={{ key: 'id', dir: 'desc'}}
            emptyText="Buyurtmalar yo'q"/>
        )}

        <Modal show={!!selected} onHide={() =>setSelected(null)}>
            {selected && (
                <>
                  <Modal.Header closeButton>
                    <Modal.Title>
                        Buyurtma #{selected.id} <Badge bg={STATUS_VARIANTS[selected.status]}>{selected.status}</Badge>
                    </Modal.Title>
                  </Modal.Header>
                  <Modal.Body>
                    <div>
                        {selected.user_id
                            ? <Link to={`/admin/customers/${selected.user_id}`}>{selected.customer_name}</Link>
                            : selected.customer_name} · {formatPhone(selected.phone)}
                    </div>
                    {selected.address && <div className="text-muted">{selected.address}</div>}
                <ul className="mt-3">
                    {selected.items.map((i) => (
                        <li key={i.id}>{i.title} x {i.quantity} = {formatPrice(i.price * i.quantity)}</li>
                    ))}
                </ul>
                <strong>Jami: {formatPrice(selected.total)}</strong>
                  </Modal.Body>
                </>
            )}
        </Modal>
        </> 
    )
}
export default AdminOrders