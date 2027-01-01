import { useEffect, useMemo, useState } from "react";
import { Container, Row, Col, Card, Spinner, Alert, ButtonGroup, Button, Form } from "react-bootstrap";
import { orderService } from "../../../services/orderService.js";
import { formatPrice, dayKey } from "../../../utils/format.js";
import SalesBarChart from "../../charts/SalesBarChart.jsx";
import { ORDER_STATUS } from "../../../utils/constants.js";
import StatusPieChart from "../../charts/StatusPieChart.jsx";
import RevenueLineChart from "../../charts/RevenueLineChart.jsx"

const toTime = (s) => new Date(s.replace(' ', 'T') + 'Z').getTime()

function StatCard({ title, value, variant = "primary" }) {
    return (
        <Card className={`border-${variant} h-100`}>
            <Card.Body>
                <div className="text-muted small">{title}</div>
                <div className="fs-4 fw-bold">{value}</div>
            </Card.Body>
        </Card>
    )
}
const Dashboard = () => {
    const [orders, setOrders] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const [period, setPeriod] = useState('all')
    const [metric, setMetric] = useState('revenue')
    const [topN, setTopN] = useState(5)
    const [now] = useState(() => Date.now())
    useEffect(() => {
        orderService
            .list()
            .then(setOrders)
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false))
    }, [])

    const filtered = useMemo(() => {
        if (period === 'all') return orders
        const from = now - Number(period) * 86400000
        return orders.filter((o) => toTime(o.created_at) >= from)
    }, [orders, period, now])

    const valid = useMemo(() => filtered.filter((o) => o.status !== 'bekor qilindi'), [filtered])


    const stats = useMemo(() => {
        const revenue = valid.reduce((sum, o) => sum + o.total, 0)
        return {
            count: filtered.length,
            revenue,
            average: valid.length ? Math.round(revenue / valid.length) : 0,
            fresh: filtered.filter((o) => o.status === 'yangi').length,
        }
    }, [filtered, valid])

    const byProduct = useMemo(() => {
        const map = new Map()
        for (const order of valid) {
            for (const item of order.items) {
                const row = map.get(item.title) ?? { name: item.title, revenue: 0, quantity: 0 }
                row.revenue += item.price * item.quantity
                row.quantity += item.quantity
                map.set(item.title, row)
            }
        }
        return [...map.values()].sort((a, b) => b[metric] - a[metric]).slice(0, topN)
    }, [valid, metric, topN])

    const byStatus = useMemo(() => ORDER_STATUS.map((s) => ({
        name: s,
        value: filtered.filter((o) => o.status === s).length,
    })).filter((x) => x.value > 0),
    [filtered]
    )
    const byDay =useMemo(() => {
        const map = new Map()
        for (const order of valid) {
            const day = dayKey(order.created_at)
            map.set(day, (map.get(day) ?? 0) + order.total)
        }
        return [...map.entries()].sort().map(([day, revenue]) => ({ day: day.slice(5), revenue }))
    }, [valid])

    if (loading) return <Spinner animation="border" />
    if (error) return <Alert variant="danger">{error}</Alert>
    return (
        <Container>
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                <h3 className="mb-0">Dashboard</h3>
                <Form.Select
                    style={{ width: 'auto' }}
                    value={period}
                    onChange={(e) => setPeriod(e.target.value)}>
                    <option value="all">Hamma vaqt</option>
                    <option value="30">Oxirgi 30 kun</option>
                    <option value="7">Oxirgi 7 kun</option>
                </Form.Select>
            </div>

            <Row xs={2} lg={4} className="g-3 mb-4">
                <Col>
                    <StatCard title="Buyurtmalar" value={stats.count} />
                </Col>
                <Col>
                    <StatCard title="Tushum" value={formatPrice(stats.revenue)} variant="success" />
                </Col>
                <Col>
                    <StatCard title="O'rtacha chek" value={formatPrice(stats.average)} variant="info" />
                </Col>
                <Col>
                    <StatCard title="Yangi (ko'rilmagan)" value={stats.fresh} variant="warning" />
                </Col>
            </Row>
            <Row className="g-4">
                <Col lg={7}>
                    <Card>
                        <Card.Body>
                            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                                <Card.Title className="mb-0">Eng ko'p sotilgan maxsulotlar</Card.Title>
                                <div className="d-flex gap-2">
                                    <ButtonGroup size="sm">
                                        <Button
                                            variant={metric === 'revenue' ? 'primary' : 'outline-primary'}
                                            onClick={() => setMetric('revenue')}>Summa</Button>
                                        <Button
                                            variant={metric === 'quantity' ? 'primary' : 'outline-primary'}
                                            onClick={() => setMetric('quantity')}>Soni</Button>
                                    </ButtonGroup>
                                    <Form.Select
                                        size="sm"
                                        style={{ width: 'auto' }}
                                        value={topN}
                                        onChange={(e) => setTopN(Number(e.target.value))}>
                                        <option value={3}>Top 3</option>
                                        <option value={5}>Top 5</option>
                                        <option value={10}>Top 10</option>
                                    </Form.Select>
                                </div>
                            </div>
                            <SalesBarChart data={byProduct} metric={metric} />
                        </Card.Body>
                    </Card>
                </Col>
                <Col lg={5}>
                    <Card className="h-100">
                        <Card.Body>
                            <Card.Title>Buyurtma holatlari</Card.Title>
                            <StatusPieChart data={byStatus} />
                        </Card.Body>
                    </Card>
                </Col>
                <Col xs={12}>
                <Card>
                    <Card.Body>
                        <Card.Title>Kunlar bo'yicha tushum</Card.Title>
                        <RevenueLineChart data={byDay}/>
                    </Card.Body>
                </Card>
                </Col>
            </Row>
        </Container>
    )
}
export default Dashboard