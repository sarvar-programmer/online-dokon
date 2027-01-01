import { Container, Table, Button, Alert, Form } from "react-bootstrap";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAlert } from "../context/AlertContext";
import { formatPrice } from "../../utils/format";
const Cart = () => {
    const { items, total, setQuantity, remove, clear } = useCart()
    const alert = useAlert()
    if (items.length === 0) {
        return (
            <Container>
                <Alert variant="info">
                    Savat bo'sh. <Link to='/'>Barcha mahsulotlar</Link>
                </Alert>
            </Container>
        )
    }
    const handleRemove = (item) => {
        remove(item.id)
        alert.info(`"${item.title}" savatdan olib tashlandi`)
    }
    const handleClear = () => {
        clear()
        alert.info("Savat tozalandi")
    }

    return (
        <Container>
            <Table responsive bordered align="middle">
                <thead>
                    <tr>
                        <th>Mahsulot</th>
                        <th>Narxi</th>
                        <th style={{ width: 120 }}>Soni</th>
                        <th>Jami</th>
                        <th></th>
                    </tr>
                </thead>
                <tbody>
                    {items.map((i) => (
                        <tr key={i.id}>
                            <td><img src={i.img} alt={i.title}
                                style={{ width: 50, height: 50, objectFit: 'contain' }} />
                                {' '}{i.title}</td>
                            <td>{formatPrice(i.price)}</td>
                            <td>
                                <Form.Control type="number"
                                    min={1}
                                    max={i.stock}
                                    value={i.quantity}
                                    onChange={(e) => setQuantity(i.id, Number(e.target.value))}
                                />
                                {i.quantity > i.stock && <div className="text-danger small">Omborda {i.stock} ta qolgan</div>}
                            </td>
                            <td>{formatPrice(i.price * i.quantity)}</td>
                            <td align="middle"><Button variant='outline-danger' size="sm" onClick={() => handleRemove(i)}>O'chirish</Button></td>
                        </tr>
                    ))}
                </tbody>
            </Table>
            <div className="d-grid gap-4">
                <Button variant="outline-secondary" onClick={handleClear} className="ms-auto">Savatni tozalash</Button>
                <div className="text-end">
                    <div className="fs-4 fw-bold mb-4">Jami: {formatPrice(total)}</div>
                    <Button as={Link} to="/checkout" variant="success">Buyurtma berish</Button>
                </div>
            </div>
        </Container>
    )
}
export default Cart;