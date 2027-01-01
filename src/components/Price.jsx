import { Badge } from 'react-bootstrap'
import { formatPrice, salePrice } from '../utils/format'

const Price = ({ product }) => {
    if (!product.discount) return <>{formatPrice(product.price)}</>
    return (
        <>
            {formatPrice(salePrice(product))}{' '}
            <del className="text-muted small fw-normal">{formatPrice(product.price)}</del>{' '}
            <Badge bg="danger">-{product.discount}%</Badge>
        </>
    )
}
export default Price
