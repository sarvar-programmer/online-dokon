import { useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { Form, Button, Alert, Row, Col, Card, Container } from "react-bootstrap";
import { orderService } from "../../services/orderService";
import { useCart } from "../context/CartContext";
import { useAlert } from "../context/AlertContext";
import { formatPrice } from "../../utils/format";
import { useAuth } from "../context/AuthContext";

const validate = ({ name, phone }) => {
    const errors = {}
    if (name.trim().length < 2) {
        errors.name = 'Ismingizni kiriting'
    }
    if (!/^\+998\d{9}$/.test(phone.replace(/\s+/g, ''))) {
        errors.phone = "Telefon formati: +998901234567"
    }
    return errors
}
const Checkout = () => {
    const { items, clear, total } = useCart()
    const { user } = useAuth()
    const navigate = useNavigate()
    const alert = useAlert()
    const [form, setForm] = useState({ 
        name: user?.name ?? '',
        phone: user?.phone ?? '+998',
        address: '',
    })
    const [touched, setTouched] = useState({})
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const [placed, setPlaced] = useState(false)

    const errors = validate(form)
    const hasErrors = Object.keys(errors).length > 0

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })
    const handleBlur = (e) => setTouched({ ...touched, [e.target.name]: true })
    if (items.length === 0) {
        return placed ? null : <Navigate to="/cart" replace />
    }
    const handleSubmit = async (e) => {
        e.preventDefault()
        if (hasErrors) return setTouched({ name: true, phone: true })

        setLoading(true)
        setError('')
        try {
            const result = await orderService.create({
                ...form,
                userId: user.id,
                items: items.map((i) => ({ productId: i.id, quantity: i.quantity })),
            })
            setPlaced(true)
            clear()
            alert.success(`Buyurma #${result.id} qabul qilindi`)
            navigate(`/success/${result.id}`, { replace: true })
        }
        catch (err) {
            setError(err.message)
            alert.error(err.message)
        } finally {
            setLoading(false)
        }
    }
    return (
        <Container>
            <Row className="g-4">
                <Col md={12}>
                    <h3 className="mb-3">Buyurtma ma'lumotlari</h3>
                    {error && <Alert variant="danger">{error}</Alert>}
                    <Form onSubmit={handleSubmit} noValidate>
                        <Form.Group className="mb-3">
                            <Form.Label>Ismingiz</Form.Label>
                            <Form.Control
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                isInvalid={touched.name && !!errors.name} />
                            <Form.Control.Feedback type="invalid">{errors.name}</Form.Control.Feedback>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Telefoningiz</Form.Label>
                            <Form.Control
                                name="phone"
                                type="tel"
                                value={form.phone}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                isInvalid={touched.phone && !!errors.phone} />
                            <Form.Control.Feedback type="invalid">{errors.phone}</Form.Control.Feedback>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Manzil</Form.Label>
                            <Form.Control name="address" value={form.address} onChange={handleChange} />
                        </Form.Group>
                        <Button type="submit" variant="success" disabled={loading || hasErrors}>
                            {loading ? 'Yuborilmoqda...' : 'Buyurmani tasdiqlash'}
                        </Button>
                    </Form>
                </Col>
                <Col md={5} className="d-flex">
                    <Card >
                        <Card.Body >
                            <Card.Title className="text-center">Buyurtmangiz</Card.Title>
                            {items.map((i) => (
                                <div key={i.id} className="d-flex flex-column align-items-start mb-3" >
                                    <span><Card.Img src={i.img} /> <br />{i.title} × {i.quantity}</span>
                                    <span>{formatPrice(i.price * i.quantity)}</span>
                                </div>
                            ))}
                            <hr />
                            <div className="d-flex justify-content-between fw-bold">
                                <span>Jami</span>
                                <span>{formatPrice(total)}</span>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    )
}
export default Checkout;