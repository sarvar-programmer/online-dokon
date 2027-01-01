import { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { Form, Button, Card, Alert} from "react-bootstrap";
import { useAlert } from "../context/AlertContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const Login = () => {
    const { login } = useAuth();
    const toast = useAlert()
    const navigate = useNavigate();
    const location = useLocation();
    const from = location.state?.from?.pathname

    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError("")
        setLoading(true)
        try {
            const user = await login(username, password)
            const isAdmin = user.role === 'admin'
            toast .success(isAdmin ?  'Xush kelibsiz, admin!' : `Xush kelibsiz, ${user.name}!`)
            navigate(from || (isAdmin ? '/admin' : '/'), { replace: true})
        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }
    return(
        <Card className="mx-auto" style={{maxWidth: 400}}>
            <Card.Body>
                <Card.Title className="mb-3">Tizimga kirish</Card.Title>
                {error && <Alert variant="danger">{error}</Alert>}
                <Form onSubmit={handleSubmit}>
                    <Form.Group className="mb-3">
                        <Form.Label>Login</Form.Label>
                        <Form.Control value={username} onChange={(e) => setUsername(e.target.value)} autoFocus/>
                    </Form.Group>
                    <Form.Group className="mb-3">
                        <Form.Label>Parol</Form.Label>
                        <Form.Control type="password" value={password} onChange={(e) =>setPassword(e.target.value)}/>
                    </Form.Group>
                    <Button type="submit" className="w-100" disabled={loading || !username || !password}>{loading ? 'Kirilmoqda...': 'Kirish'}</Button>
                </Form>
                <div className="text-center mt-3 small">
                    <Link to="/forgot">Parolni unutdim</Link>
                </div>
                <div className="text-center mt-3 small">
                    Akkauntingiz yoqmi ? {' '}
                    <Link to="/register" state={location.state}>
                      Royxatdan o'tish
                    </Link>
                </div>
            </Card.Body>
        </Card>
    )
}
export default Login;