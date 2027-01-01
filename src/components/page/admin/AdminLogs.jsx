import { useEffect, useState } from 'react'
import { Alert, Spinner } from 'react-bootstrap'
import { logService } from '../../../services/logService'
import { formatDate } from '../../../utils/format'
import DataTable from '../../DataTable'

const columns = [
    { key: 'at', title: 'Vaqt', className: 'text-nowrap', render: (l) => formatDate(l.at) },
    { key: 'actor', title: 'Kim' },
    { key: 'action', title: 'Nima qildi' },
]

const AdminLogs = () => {
    const [logs, setLogs] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        logService
            .list()
            .then(setLogs)
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false))
    }, [])

    if (loading) return <Spinner animation="border" />
    if (error) return <Alert variant="danger">{error}</Alert>
    return (
        <>
            <h3 className="mb-3">Amallar tarixi</h3>
            <DataTable
                columns={columns}
                rows={logs}
                pageSizeOption={[20, 50, 100]}
                emptyText="Hali hech narsa o'zgartirilmagan" />
        </>
    )
}
export default AdminLogs
