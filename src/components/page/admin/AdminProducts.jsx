import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Spinner, Alert, Badge, Form, Button, Row, Col, Card } from 'react-bootstrap'
import { produceService } from '../../../services/productService.js'
import { categoryService } from '../../../services/categoryService.js'
import { DEFAULT_CATEGORY, LOW_STOCK } from '../../../utils/constants.js'
import Price from '../../Price.jsx'
import DataTable from '../../DataTable.jsx'
import { useAlert } from '../../context/AlertContext.jsx'
const EMPTY = { title: '', description: '', price: '', stock: '', discount: '', category: DEFAULT_CATEGORY, img: '' }

// Jadval ustunlari: DataTable shu ro'yxatga qarab o'zi chizadi

const AdminProducts = () => {
    const alert = useAlert()
    const [products, setProducts] = useState([])
    const [categories, setCategories] = useState([])
    const [loading, setLoading] = useState(true)
    const [form, setForm] = useState(EMPTY)
    const [editingId, setEditingId] = useState(null)
    const [error, setError] = useState('')
    const [saving, setSaving] = useState(false)
    const load = () =>
        produceService
            .list()
            .then(setProducts)
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false))
    useEffect(() => {
        load()
        categoryService.list().then(setCategories).catch(() => { })
    }, [])
    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

    const reset = () => {
        setForm(EMPTY)
        setEditingId(null)
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        setSaving(true)
        try {
            if (editingId) {
                await produceService.update(editingId, form)
                alert.success(`"${form.title}" yangilandi`)
            } else {
                await produceService.create(form)
                alert.success(`"${form.title}" qo'shildi`)
            }
            reset()
            await load()
        } catch (err) {
            setError(err.message)
        } finally {
            setSaving(false)
        }
    }
    const handleEdit = (p) => {
        setEditingId(p.id)
        setForm({
            title: p.title,
            description: p.description,
            price: String(p.price),
            stock: String(p.stock),
            discount: String(p.discount),
            category: p.category,
            img: p.img
        })
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }
    const handleDelet = async (p) => {
        if (!window.confirm(`"${p.title}" o'chirilsinmi?`)) return
        try {
            await produceService.remove(p.id)
            setProducts((prev) => prev.filter((x) => x.id !== p.id))
            if (editingId === p.id) reset()
            alert.success(`"${p.title}" o'chirildi`)
        } catch (err) {
            alert.error(err.message)
        }
    }
    const columns = [
        { key: 'id', title: '#' },
        {
            key: 'title',
            title: 'Mahsulot',
            render: (p) => (
                <span>
                    {p.img && (
                        <img
                            src={p.img}
                            alt={p.title}
                            width="40"
                            height="40"
                            style={{ objectFit: 'cover', borderRadius: 6, marginRight: 10 }}
                        />
                    )}
                    {p.title}
                </span>
            ),
        },
        { key: 'category', title: 'Kategoriya' },
        { key: 'price', title: 'Narxi', render: (p) => <Price product={p} /> },
        {
            key: 'stock',
            title: 'Qoldiq',
            render: (p) => (
                <Badge bg={p.stock === 0 ? 'danger' : p.stock <= LOW_STOCK ? 'warning' : 'success'}>
                    {p.stock === 0 ? 'Tugagan' : `${p.stock} ta`}
                </Badge>
            ),
        },
        {
            title: '',
            className: 'text-end text-nowrap',
            render: (p) => (
                <>
                    <Button as={Link} to={`/admin/products/${p.id}`} size='sm' variant='outline-secondary' className='me-2'>
                        Do'konda ko'rish
                    </Button>
                    <Button size='sm' variant='outline-primary' className='me-2' onClick={() => handleEdit(p)}>
                        Tahrirlash
                    </Button>
                    <Button size='sm' variant='outline-danger' onClick={() => handleDelet(p)}>
                        O'chirish
                    </Button>

                </>
            ),
        },
    ]
    return (
        <>
            <Card className='mb-4'>
                <Card.Body>
                    <Card.Title>
                        {editingId ? `Tahrirlash (#${editingId})` : "Yangi mahsulot qo'shish"}
                    </Card.Title>
                    {error && <Alert variant='danger'>{error}</Alert>}
                    <Form onSubmit={handleSubmit}>
                        <Row className='g-2'>
                            <Col md={4}>
                                <Form.Control name='title' placeholder='Nomi' value={form.title} onChange={handleChange} />
                            </Col>
                            <Col md={3}>
                                <Form.Control name='price'
                                    type='number'
                                    min={1}
                                    placeholder='Narxi'
                                    value={form.price}
                                    onChange={handleChange} />
                            </Col>
                            <Col md={2}>
                                <Form.Control name='stock'
                                    type='number'
                                    min={0}
                                    placeholder='Qoldiq'
                                    value={form.stock}
                                    onChange={handleChange} />
                            </Col>
                            <Col md={3}>
                                <Form.Control name='discount'
                                    type='number'
                                    min={0}
                                    max={90}
                                    placeholder='Chegirma, %'
                                    value={form.discount}
                                    onChange={handleChange} />
                            </Col>
                            <Col md={4}>
                                <Form.Select name='category'
                                    aria-label='Kategoriya'
                                    value={form.category}
                                    onChange={handleChange}>
                                    {categories.map((c) => (
                                        <option key={c.name} value={c.name}>{c.name}</option>
                                    ))}
                                </Form.Select>
                            </Col>
                            <Col md={8}>
                                <Form.Control name='img' placeholder='Rasm' value={form.img} onChange={handleChange} />
                            </Col>
                            <Col xs={12}>
                                <Form.Control
                                    name='description'
                                    placeholder='Tavsif'
                                    value={form.description}
                                    onChange={handleChange} />
                            </Col>
                        </Row>
                        <div className="mt-3 d-flex gap-2">
                            <Button type='submit' disabled={saving}>
                                {saving ? 'Saqlamoqda...' : editingId ? 'Saqlash' : "Qo'shish"}
                            </Button>
                            {editingId && (
                                <Button variant='outline-secondary' onClick={reset}>Bekor qilish</Button>
                            )}
                        </div>
                    </Form>
                </Card.Body>
            </Card>
            {loading ? (
                <Spinner animation='border' />
            ) : (
                <DataTable
                    columns={columns}
                    rows={products}
                    initialSort={{ key: 'id', dir: 'desc' }}
                    emptyText="Mahsulot yo'q. Yuqoridagi forma bilan qoshing" />
            )}
        </>
    )
}
export default AdminProducts