import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Spinner, Alert, Badge, Container, Row, Col, Button, Form } from "react-bootstrap";
import { useCart } from '../context/CartContext'
import { useAlert } from "../context/AlertContext";
import productService from "../../services/productService";
import Price from "../Price";
import { useRequireAuth } from "../../hooks/useRequireAuth";

const ProductDetail = ({ preview = false }) => {
    const { id } = useParams();
    const navigate = useNavigate()
    const { add } = useCart()
    const toast = useAlert()
    const requireAuth = useRequireAuth()

    const [quantity, setQuantity] = useState(1)
    const [product, setProduct] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        let ignore = false
        productService
            .get(id)
            .then((data) => {
                if (ignore) return
                setProduct(data)
                setError('')
            })
            .catch((err) => !ignore && setError(err.message))
        return () => {
            ignore = true
        }
    }, [id])
    if (error) {
        return (
            <>
                <Alert variant="danger"> {error} </Alert>
                <Link to={preview ? '/admin/products' : '/'}>Orqaga</Link>
            </>)
    }
    if (!product || product.id !== Number(id))
        return <Spinner animation="border" />

    const handleAdd = () => {
        if (!requireAuth()) return
        if (!add(product, quantity)) {
            toast.error(`Omborda ${product.stock} ta bor, savatdagisi bilan birga bundan oshmasin`)
            return
        }
        toast.success(`"${product.title}" (${quantity} ta) savatga qo'shildi`)
        navigate('/cart')
    }
    return (
        <Container>
            <Row className=" g-4">
                <Col md={4} className="text-center">
                    <img
                        src={product.img}
                        alt={product.title}
                        className="img-fluid"
                        style={{ maxHeight: 400, objectFit: 'contain' }}
                    />
                </Col>
                <Col md={8}>
                    <Badge bg="secondary" >{product.category}</Badge>
                    <h2 className="mt-2">{product.title}</h2>
                    <p className="text-muted">{product.description}</p>
                    <h4 className="mb-4"><Price product={product} /></h4>
                    <p className={product.stock > 0 ? 'text-success' : 'text-danger'}>
                        {product.stock > 0 ? `Omborda: ${product.stock} ta` : 'Tugagan'}
                    </p>

                    {!preview && <div className="d-flex gap-2 align-items-center" style={{width: 280 }}>
                        <Form.Control
                        type="number"
                        min={1}
                        max={product.stock}
                        value={quantity}
                        onChange={ (e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}/>
                        <Button onClick={handleAdd} disabled={product.stock === 0}>Savatga qo'shish</Button>
                    </div>}
                    <div className="mt-3">
                        <Link to={preview ? '/admin/products' : '/'}>Barcha mahsulotlar</Link>
                    </div>
                </Col>
            </Row>
        </Container>
    )
}
export default ProductDetail;