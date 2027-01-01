import { useState } from 'react';
import { Link, useLocation, useNavigate} from 'react-router-dom';
import { Form, Button, Card, Alert } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import { useAlert } from '../context/AlertContext';

function validate({ name, username, phone, password, confirm }) {
    const errors = {}
    if (name.trim().length < 3) errors.name = 'Ism kiriting (kamida 3 harf)'
    if (!/^[a-zA-Z0-9]{3,20}$/.test(username.trim())) {
        errors.username = "3-20 ta harf , raqam bolishi kerak"
    }
    if (!/^\+998\d{9}$/.test(phone.replace(/\s+/g, ''))) {
        errors.phone = "Telefon +998901234567 korinishida bolishi kerak"
    }
    if (password.length < 6) errors.password = "Parol kamida 6 ta belgidan iborat bo'lsin"
    if (confirm !== password) errors.confirm = "Parollar bir xil emas"
    return errors
}
const Registr = () => {
    const { register } = useAuth()
    const toast = useAlert()
    const navigate = useNavigate()
    const location = useLocation()
    const from = location.state?.from?.pathname || '/'
    
    const [form, setForm] = useState({
        name: '',
        username: '',
        phone: '+998',
        password: '',
        confirm: '',
    })
    const [touched, setTouched] = useState({})
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false) 

    const errors = validate(form)
    const hasErrors = Object.keys(errors).length > 0 
    const handleChange = (e) => setForm({...form, [e.target.name]: e.target.value})
    const handleBlur = (e) => setTouched({...touched, [e.target.name]: true})

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (hasErrors) {
            return setTouched({ name: true, username: true, phone: true, password: true, confirm: true })
        }
        setLoading(true)
        setError('')
        try {
            const user = await register({
                name: form.name,
                username: form.username,
                phone: form.phone,
                password: form.password
            })
            toast.success(`Xush kelibsiz ${user.name}! Ro'yxatdan o'tdingiz`)
            navigate(from, { replace: true })
        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }
    const field = (name, label, props = {}) => (
        <Form.Group className='mb-3'>
            <Form.Label>{label}</Form.Label>
            <Form.Control 
            name={name}
            value={form[name]}
            onChange={handleChange}
            onBlur={handleBlur}
            isInvalid={touched[name] && !!errors[name]}
            {...props}/>
            <Form.Control.Feedback type='invalid'>{errors[name]}</Form.Control.Feedback>
        </Form.Group>
    )
    return(
        <Card className='mx-auto' style={{ maxWidth: 440}}>
            <Card.Body>
                <Card.Title className='mb-3'>Ro'yxatdan o'tish</Card.Title>
                {error && <Alert variant='danger'>{error}</Alert>}
                <Form onSubmit={handleSubmit} noValidate>
                    {field('name', 'Ismingiz', { autoFocus: true})}
                    {field('username', 'Login')}
                    {field('phone', 'Telefon')}
                    {field('password', 'Parol', { type: 'password'})}
                    {field('confirm', 'Parolni takrorlang' , { type: 'password'})}
                    <Button type='submit' className='w-100' disabled={loading || hasErrors}>
                        {loading ? 'Yuborilmoqda...' : "Ro'yxatdan o'tish"}
                    </Button>
                </Form>
                <div className='text-center mt-3 small' >
                    Akkauntingiz bormi? {' '}
                    <Link to='/login' state={location.state}>Kirish</Link>
                </div>
            </Card.Body>
        </Card>
    )
}
export default Registr