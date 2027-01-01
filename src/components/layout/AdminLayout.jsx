import { useEffect, useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Badge, Button, Nav, Navbar } from 'react-bootstrap'
import { useAuth } from '../context/AuthContext'
import { useDbChange } from '../../hooks/useDbChange'
import { orderService } from '../../services/orderService'
import { userService } from '../../services/userService'

const AdminLayout = () => {
    const { logout } = useAuth()
    const navigate = useNavigate()
    const [counts, setCounts] = useState({ orders: 0, resets: 0 })

    const loadCounts = () =>
        Promise.all([orderService.list({ status: 'yangi' }), userService.list()])
            .then(([orders, users]) => setCounts({
                orders: orders.length,
                resets: users.filter((u) => u.resetRequestedAt).length,
            }))
            .catch(() => { })
    useEffect(() => {
        loadCounts()
    }, [])
    useDbChange(loadCounts)

    const links = [
        { to: '/admin', title: 'Dashboard', end: true },
        { to: '/admin/orders', title: 'Buyurtmalar', count: counts.orders },
        { to: '/admin/products', title: 'Mahsulotlar' },
        { to: '/admin/categories', title: 'Kategoriyalar' },
        { to: '/admin/customers', title: 'Mijozlar', count: counts.resets },
        { to: '/admin/logs', title: 'Amallar tarixi' },
    ]
    const handleLogout = () => {
        logout()
        navigate('/login')
    }
    return (
        <div className="d-md-flex min-vh-100">
            <Navbar bg="dark" data-bs-theme="dark" expand="md"
                className="flex-md-column align-items-stretch p-3 flex-shrink-0" style={{ minWidth: 230 }}>
                <Navbar.Brand>Admin panel</Navbar.Brand>
                <Navbar.Toggle aria-controls="admin-nav" />
                <Navbar.Collapse id="admin-nav" className="align-items-start">
                    <Nav className="flex-column w-100">
                        {links.map((l) => (
                            <Nav.Link key={l.to} as={NavLink} to={l.to} end={l.end}
                                className="d-flex justify-content-between align-items-center gap-2">
                                {l.title}
                                {l.count > 0 && <Badge bg="danger">{l.count}</Badge>}
                            </Nav.Link>
                        ))}
                        <Button variant="outline-light" size="sm" className="mt-3" onClick={handleLogout}>
                            Chiqish
                        </Button>
                    </Nav>
                </Navbar.Collapse>
            </Navbar>
            <main className="flex-grow-1 p-3 p-md-4" style={{ minWidth: 0 }}>
                <Outlet />
            </main>
        </div>
    )
}
export default AdminLayout
