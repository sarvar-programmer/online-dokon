import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Alert, Badge, Button, Card, Col, Form, Modal, Row, Spinner } from 'react-bootstrap'
import { userService } from '../../../services/userService'
import { orderService } from '../../../services/orderService'
import { useAlert } from '../../context/AlertContext'
import { formatDate, formatPhone, formatPrice } from '../../../utils/format'
import { USER_BLOCKED } from '../../../utils/constants'
import OrderList from '../../OrderList'

const AdminCustomerDetail = () => {
    const { id } = useParams()
    const toast = useAlert()
    const [user, setUser] = useState(null)
    const [orders, setOrders] = useState([])
    const [form, setForm] = useState({ name: '', phone: '' })
    const [error, setError] = useState('')
    const [saving, setSaving] = useState(false)
    const [reason, setReason] = useState(null)

    const load = () =>
        Promise.all([userService.get(id), orderService.list({ userId: id })])
            .then(([foundUser, foundOrders]) => {
                setUser(foundUser)
                setOrders(foundOrders)
                setForm({ name: foundUser.name, phone: foundUser.phone })
            })
            .catch((err) => setError(err.message))
    useEffect(() => {
        load()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id])

    const run = async (action, message) => {
        setSaving(true)
        try {
            await action()
            toast.success(message)
            await load()
        } catch (err) {
            toast.error(err.message)
        } finally {
            setSaving(false)
        }
    }
    const handleSave = (e) => {
        e.preventDefault()
        run(() => userService.update(id, form), "Ma'lumotlar saqlandi")
    }
    const handleBlock = async (e) => {
        e.preventDefault()
        await run(() => userService.block(id, reason), 'Mijoz bloklandi')
        setReason(null)
    }
    const handleApprove = () => {
        const question = `${user.name} (${formatPhone(user.phone)}) ga qo'ng'iroq qilib, o'zi ekanini tekshirdingizmi?`
        if (!window.confirm(question)) return
        run(() => userService.approveReset(id), 'Parolni tiklashga ruxsat berildi')
    }

    if (error) return <Alert variant="danger">{error} <Link to="/admin/customers">Mijozlar</Link></Alert>
    if (!user) return <Spinner animation="border" />
    const blocked = user.status === USER_BLOCKED
    return (
        <>
            <Link to="/admin/customers">← Mijozlar</Link>
            <h3 className="my-3">
                {user.name} <Badge bg={blocked ? 'danger' : 'success'}>{user.status}</Badge>
            </h3>
            {user.resetRequestedAt && (
                <Alert variant="warning">
                    <div className="mb-2">Parolni tiklashni so'ragan: {formatDate(user.resetRequestedAt)}</div>
                    <Button size="sm" variant="success" className="me-2" disabled={saving} onClick={handleApprove}>
                        Ruxsat berish
                    </Button>
                    <Button size="sm" variant="outline-danger" disabled={saving}
                        onClick={() => run(() => userService.rejectReset(id), "So'rov rad etildi")}>
                        Rad etish
                    </Button>
                </Alert>
            )}
            {blocked && <Alert variant="danger">Bloklash sababi: {user.blockReason}</Alert>}
            <Row className="g-4 mb-4">
                <Col lg={6}>
                    <Card className="h-100">
                        <Card.Body>
                            <Card.Title>Ma'lumotlar</Card.Title>
                            <Form onSubmit={handleSave}>
                                <Form.Group className="mb-2" controlId="customer-name">
                                    <Form.Label>Ism</Form.Label>
                                    <Form.Control value={form.name}
                                        onChange={(e) => setForm({ ...form, name: e.target.value })} />
                                </Form.Group>
                                <Form.Group className="mb-3" controlId="customer-phone">
                                    <Form.Label>Telefon</Form.Label>
                                    <Form.Control value={form.phone}
                                        onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                                </Form.Group>
                                <Button type="submit" disabled={saving}>Saqlash</Button>
                            </Form>
                        </Card.Body>
                    </Card>
                </Col>
                <Col lg={6}>
                    <Card className="h-100">
                        <Card.Body>
                            <Card.Title>Akkaunt</Card.Title>
                            <div>Login: <strong>{user.username}</strong></div>
                            <div>Ro'yxatdan o'tgan: {formatDate(user.created_at)}</div>
                            <div>Buyurtmalar: {user.orderCount}</div>
                            <div className="mb-3">Jami xarid: {formatPrice(user.totalSpent)}</div>
                            <div className="d-flex flex-wrap gap-2">
                                {blocked ? (
                                    <Button variant="success" disabled={saving}
                                        onClick={() => run(() => userService.unblock(id), 'Mijoz blokdan chiqarildi')}>
                                        Blokdan chiqarish
                                    </Button>
                                ) : (
                                    <Button variant="outline-danger" disabled={saving} onClick={() => setReason('')}>
                                        Bloklash
                                    </Button>
                                )}
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
            <h5>Buyurtmalari</h5>
            <OrderList orders={orders} />

            <Modal show={reason !== null} onHide={() => setReason(null)}>
                <Form onSubmit={handleBlock}>
                    <Modal.Header closeButton><Modal.Title>Mijozni bloklash</Modal.Title></Modal.Header>
                    <Modal.Body>
                        <Form.Group controlId="block-reason">
                            <Form.Label>Sababi (mijozga ko'rsatiladi)</Form.Label>
                            <Form.Control value={reason ?? ''} onChange={(e) => setReason(e.target.value)} autoFocus />
                        </Form.Group>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button type="submit" variant="danger" disabled={saving || (reason ?? '').trim().length < 3}>
                            Bloklash
                        </Button>
                    </Modal.Footer>
                </Form>
            </Modal>
        </>
    )
}
export default AdminCustomerDetail
