import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Alert, Button, Card, Form } from 'react-bootstrap'
import { useAuth } from '../context/AuthContext'
import { useAlert } from '../context/AlertContext'

const EMPTY = { oldPassword: '', newPassword: '', confirm: '' }

const ChangePassword = () => {
    const { changePassword } = useAuth()
    const toast = useAlert()
    const navigate = useNavigate()
    const [form, setForm] = useState(EMPTY)
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (form.newPassword !== form.confirm) return setError('Yangi parollar bir xil emas')
        setError('')
        setLoading(true)
        try {
            await changePassword(form.oldPassword, form.newPassword)
            toast.success('Parol almashtirildi')
            navigate('/')
        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }
    const field = (name, label) => (
        <Form.Group className="mb-3" controlId={name}>
            <Form.Label>{label}</Form.Label>
            <Form.Control type="password" name={name} value={form[name]} onChange={handleChange} />
        </Form.Group>
    )
    return (
        <Card className="mx-auto" style={{ maxWidth: 400 }}>
            <Card.Body>
                <Card.Title className="mb-3">Parolni almashtirish</Card.Title>
                {error && <Alert variant="danger">{error}</Alert>}
                <Form onSubmit={handleSubmit}>
                    {field('oldPassword', 'Hozirgi parol')}
                    {field('newPassword', 'Yangi parol (kamida 6 ta belgi)')}
                    {field('confirm', 'Yangi parolni takrorlang')}
                    <Button type="submit" className="w-100" disabled={loading}>
                        {loading ? 'Saqlanmoqda...' : 'Saqlash'}
                    </Button>
                </Form>
            </Card.Body>
        </Card>
    )
}
export default ChangePassword
