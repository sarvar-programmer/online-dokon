import { Navbar, Nav, Container, Badge, Button } from "react-bootstrap";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext.jsx";
import { useCart } from "./context/CartContext.jsx";
import { useAlert } from "./context/AlertContext.jsx";

const AppNavbar = () => {
    const { user, logout } = useAuth()
    const { count } = useCart()
    const toast = useAlert()
    const navigate = useNavigate()

    const handleLogout = () => {
        logout()
        navigate('/')
        toast.info('Tizimdan chiqdingiz')
    }
    return (
        <Navbar bg="dark" data-bs-theme="dark" expand="md" className="mb-4">
            <Container >
                <Navbar.Brand as={Link} to="/" className="text-light" >
                    Online do'kon
                </Navbar.Brand>
                <Navbar.Toggle aria-controls="main-nav" />
                <Navbar.Collapse id="main-nav">
                    <Nav className="me-auto">
                        <Nav.Link as={NavLink} to="/" end className="text-light">Bosh sahifa</Nav.Link>
                        {user && (
                            <>
                                <Nav.Link as={NavLink} to="/orders" className="text-light">Buyurtmalarim</Nav.Link>
                                <Nav.Link as={NavLink} to="/password" className="text-light">Parol</Nav.Link>
                            </>
                        )}
                    </Nav>
                    <Nav className="align-items-md-center gap-2">
                        <Nav.Link as={NavLink} to="/cart" className="text-light">
                           Savat <Badge bg="warning" text="dark">{count}</Badge>
                        </Nav.Link>
                        {user ? (
                            <Button variant="outline-light" size="sm" onClick={handleLogout}>
                                Chiqish ({user.username})
                            </Button>
                        ) : (
                            <Nav.Link as={NavLink} to="/login" className="text-light">Kirish</Nav.Link>
                        )}
                    </Nav>
                </Navbar.Collapse>
            </Container>
        </Navbar>
    )
}
export default AppNavbar;