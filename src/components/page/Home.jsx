import { useState, useMemo, useEffect } from "react";
import { Container, Row, Col, Form, Alert, Spinner } from "react-bootstrap";
// import { seedProducts } from '../../data/seed.js';
import ProductCard from '../ProductCard.jsx'
import produceService from "../../services/productService.js";
import { salePrice } from '../../utils/format.js'
const Home = () => {
    const [products, setProducts] = useState([])
    const [categories, setCategories] = useState([])
    const [q, setQ] = useState('');
    const [category, setCategory] = useState('');
    const [sort, setSort] = useState('');
    const [loadedKey, setLoadedKey] = useState(null)
    const [error, setError] = useState('')

    const searchKey = `${category}|${q}`
    const loading = loadedKey !== searchKey

    useEffect(() => {
        produceService.categories().then(setCategories).catch(() => { })
    }, []);
    useEffect(() => {
        let ignore = false
        const timer = setTimeout(() => {
            produceService
                .list({ q, category })
                .then((data) => {
                    if (ignore) return
                    setProducts(data)
                    setError('')
                })
                .catch((err) => !ignore && setError(err.message))
                .finally(() => !ignore && setLoadedKey(searchKey))
        }, 300)
        return () => {
            ignore = true
            clearTimeout(timer)
        }
    }, [q, category, searchKey])

    const visible = useMemo(() => {
        if (sort === 'asc') return [...products].sort((a, b) => salePrice(a) - salePrice(b))
        if (sort === 'desc') return [...products].sort((a, b) => salePrice(b) - salePrice(a))
        return products
    }, [products, sort])
    return (
        <Container>
            <Row className="g-2 mb-3">
                <Col md={3}>
                    <Form.Control placeholder="Mahsulot qidirish..." value={q} onChange={(e) => setQ(e.target.value)} />
                </Col>
                <Col md={3}>
                    <Form.Select value={category} onChange={(e) => setCategory(e.target.value)}>
                        <option value="">Hamma kategoriya</option>
                        {categories.map((c) => (
                            <option value={c} key={c}>{c}</option>
                        ))}
                    </Form.Select>
                </Col>
                <Col md={3}>
                    <Form.Select value={sort} onChange={(e) => setSort(e.target.value)}>
                        <option value="">Saralash: aralash</option>
                        <option value="asc">Narx: arzondan qimmatga</option>
                        <option value="desc">Narx: qimmatdan arzonga</option>
                    </Form.Select>
                </Col>
            </Row>
            {error && <Alert variant="danger">{error}</Alert>}
            {loading && <Spinner animation="border" />}

            {!loading && !error && (
                <Alert variant={visible.length > 0 ? 'success' : 'warning'}>
                    {visible.length > 0
                        ? `${visible.length} ta mahsulot topildi`
                        : "Hech narsa topilmadi. Mahsulot nomini tekshiring"
                    }
                </Alert>
            )}
            <Row xs={1} sm={2} lg={3} className="g-4">
                {visible.map((p) => (
                    <Col key={p.id}>
                        <ProductCard product={p} />
                    </Col>
                ))}
            </Row>
        </Container>

    )
}
export default Home;