import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Alert, Button, Card, Form } from 'react-bootstrap'
import { authService } from '../../services/authService'
import { useAlert } from '../context/AlertContext'

const ForgotPassword = () => {
    const toast = useAlert()
    const navigate = useNavigate()
    const [form, setForm] = useState({ username: '', phone: '+998', password: '', confirm: '' })
    const [step, setStep] = useState('ask')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

    const run = async (action) => {
        setError('')
        setLoading(true)
        try {
            await action()
        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }
    const handleAsk = (e) => {
        e.preventDefault()
        run(async () => {
            const approved = await authService.requestReset(form.username, form.phone)
            setStep(approved ? 'newPassword' : 'sent')
        })
    }
    const handleSave = (e) => {
        e.preventDefault()
        if (form.password !== form.confirm) return setError('Parollar bir xil emas')
        run(async () => {
            await authService.completeReset(form.username, form.phone, form.password)
            toast.success('Yangi parol saqlandi, endi tizimga kiring')
            navigate('/login')
        })
    }
    const field = (name, label, type = 'text') => (
        <Form.Group className="mb-3" controlId={`forgot-${name}`}>
            <Form.Label>{label}</Form.Label>
            <Form.Control type={type} name={name} value={form[name]} onChange={handleChange} />
        </Form.Group>
    )
    return (
        <Card className="mx-auto" style={{ maxWidth: 400 }}>
            <Card.Body>
                <Card.Title className="mb-3">Parolni tiklash</Card.Title>
                {error && <Alert variant="danger">{error}</Alert>}
                {step === 'ask' && (
                    <Form onSubmit={handleAsk}>
                        {field('username', 'Login')}
                        {field('phone', "Ro'yxatdan o'tgan telefon", 'tel')}
                        <Button type="submit" className="w-100" disabled={loading || !form.username}>
                            {loading ? 'Tekshirilmoqda...' : 'Davom etish'}
                        </Button>
                    </Form>
                )}
                {step === 'sent' && (
                    <Alert variant="info">
                        Ma'lumotlar to'g'ri bo'lsa, so'rov adminga yetib bordi. Admin ruxsat bergach,
                        shu sahifaga qaytib, login va telefoningizni yana yozing va yangi parol qo'ying.
                    </Alert>
                )}
                {step === 'newPassword' && (
                    <Form onSubmit={handleSave}>
                        <Alert variant="success">Admin ruxsat berdi. Yangi parol qo'ying.</Alert>
                        {field('password', 'Yangi parol (kamida 6 ta belgi)', 'password')}
                        {field('confirm', 'Yangi parolni takrorlang', 'password')}
                        <Button type="submit" className="w-100" disabled={loading}>
                            {loading ? 'Saqlanmoqda...' : 'Saqlash'}
                        </Button>
                    </Form>
                )}
                <div className="text-center mt-3 small">
                    <Link to="/login">Kirish sahifasiga qaytish</Link>
                </div>
            </Card.Body>
        </Card>
    )
}
export default ForgotPassword
