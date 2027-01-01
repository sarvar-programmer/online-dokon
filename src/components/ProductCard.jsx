import { Card, Badge, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useCart } from './context/CartContext.jsx'
import { useAlert } from './context/AlertContext.jsx'
import Price from './Price';
import { BsCart3 } from "react-icons/bs";
import { useRequireAuth } from '../hooks/useRequireAuth.js'
const ProductCard = ({ product }) => {
    const { add } = useCart()
    const toast = useAlert()
    const requireAuth = useRequireAuth()
    const handleAdd = () => {
        if (!requireAuth()) return
        if (!add(product)) {
            toast.error(`"${product.title}" omborda boshqa qolmagan`)
            return
        }
        toast.success(`"${product.title}" savatga qoshildi`)
    }
    return (
        <Card className='h-100 shadow-sm'>
            <Card.Body className='d-flex flex-column'>
                {product.img ? (
                    <Card.Img
                        variant="top"
                        src={product.img}
                        alt={product.title}
                        style={{ height: 200, objectFit: 'contain' }}
                    />
                ) : (
                    <div className="text-center text-muted py-5">Rasm yo'q</div>
                )}
                <Badge bg='secondary' className='align-self-start mb-2'>{product.category}</Badge>
                <Card.Title>{product.title}</Card.Title>
                <Card.Text className='text-muted  small flex-grow-1'>{product.description}</Card.Text>
                <div className="fw-bold mb-3"><Price product={product} /></div>
                <div className="d-flex gap-2">
                    <Button as={Link} to={`/products/${product.id}`} variant="outline-primary"  type='' size="sm" className='flex-grow-1'>
                        Batafsil
                    </Button>
                    <Button variant="primary" size="sm" onClick={handleAdd} disabled={product.stock === 0} className='flex-grow-1'>
                        {product.stock === 0 ? 'Tugagan' : <>Savatga <BsCart3 size={24} /></>}
                    </Button>
                </div>
              
            </Card.Body>
        </Card>
    )
}
export default ProductCard;