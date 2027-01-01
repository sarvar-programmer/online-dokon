import { useEffect, useState } from 'react'
import { Alert, Button, Form, Spinner } from 'react-bootstrap'
import { categoryService } from '../../../services/categoryService'
import { useAlert } from '../../context/AlertContext'
import { DEFAULT_CATEGORY } from '../../../utils/constants'
import DataTable from '../../DataTable'

const AdminCategories = () => {
    const toast = useAlert()
    const [categories, setCategories] = useState([])
    const [name, setName] = useState('')
    const [editing, setEditing] = useState('')
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const load = () =>
        categoryService
            .list()
            .then(setCategories)
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false))
    useEffect(() => {
        load()
    }, [])

    const reset = () => {
        setName('')
        setEditing('')
    }
    const run = async (action, message) => {
        setError('')
        try {
            await action()
            toast.success(message)
            reset()
            await load()
        } catch (err) {
            setError(err.message)
        }
    }
    const handleSubmit = (e) => {
        e.preventDefault()
        if (editing) run(() => categoryService.rename(editing, name), "Kategoriya nomi o'zgardi")
        else run(() => categoryService.create(name), "Kategoriya qo'shildi")
    }
    const handleDelete = (c) => {
        if (!window.confirm(`"${c.name}" o'chirilsinmi?`)) return
        run(() => categoryService.remove(c.name), "Kategoriya o'chirildi")
    }
    const columns = [
        { key: 'name', title: 'Nomi' },
        { key: 'count', title: 'Mahsulotlar soni' },
        {
            title: '',
            className: 'text-end text-nowrap',
            render: (c) => c.name !== DEFAULT_CATEGORY && (
                <>
                    <Button size="sm" variant="outline-primary" className="me-2"
                        onClick={() => { setEditing(c.name); setName(c.name) }}>
                        Nomini o'zgartirish
                    </Button>
                    <Button size="sm" variant="outline-danger" disabled={c.count > 0}
                        onClick={() => handleDelete(c)}>
                        O'chirish
                    </Button>
                </>
            ),
        },
    ]
    if (loading) return <Spinner animation="border" />
    return (
        <>
            <h3 className="mb-3">Kategoriyalar</h3>
            {error && <Alert variant="danger">{error}</Alert>}
            <Form onSubmit={handleSubmit} className="d-flex flex-wrap gap-2 mb-3">
                <Form.Control placeholder="Kategoriya nomi" value={name}
                    onChange={(e) => setName(e.target.value)} style={{ maxWidth: 300 }} />
                <Button type="submit">{editing ? 'Saqlash' : "Qo'shish"}</Button>
                {editing && <Button variant="outline-secondary" onClick={reset}>Bekor qilish</Button>}
            </Form>
            <DataTable columns={columns} rows={categories} rowKey="name" />
            <p className="text-muted small mt-2">
                Ichida mahsulot bor kategoriyani o'chirib bo'lmaydi. "{DEFAULT_CATEGORY}" doim qoladi.
            </p>
        </>
    )
}
export default AdminCategories
