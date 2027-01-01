import { useEffect, useState } from 'react'
import { Alert, Container, Spinner } from 'react-bootstrap'
import { useAuth } from '../context/AuthContext'
import { orderService } from '../../services/orderService'
import OrderList from '../OrderList'

const MyOrders = () => {
    const { user } = useAuth()
    const [orders, setOrders] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        orderService
            .list({ userId: user.id })
            .then(setOrders)
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false))
    }, [user.id])

    return (
        <Container>
            <h3 className="mb-3">Mening buyurtmalarim</h3>
            {error && <Alert variant="danger">{error}</Alert>}
            {loading ? <Spinner animation="border" /> : <OrderList orders={orders} />}
        </Container>
    )
}
export default MyOrders
