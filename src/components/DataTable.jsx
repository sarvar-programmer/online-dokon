import { useMemo, useState } from "react";
import { Table, Form, Pagination } from "react-bootstrap";

const DataTable = ({
    columns,
    rows,
    rowKey = 'id',
    pageSizeOption = [5, 10, 20],
    emptyText = "Ma'lumot yo'q",
    initialSort = null }) => {
    const [sort, setSort] = useState(initialSort)
    const [pageSize, setPageSize] = useState(pageSizeOption[0])
    const [page, setPage] = useState(1)

    const sorted = useMemo(() => {
        if (!sort) return rows
        const copy = [...rows]
        copy.sort((a, b) => {
            const x = a[sort.key]
            const y = b[sort.key]
            const result = typeof x === 'number' && typeof y === 'number'
                ? x - y
                : String(x ?? '').localeCompare(String(y ?? ''), 'uz', { numeric: true })
            return sort.dir === 'asc' ? result : -result
        })
        return copy
    }, [rows, sort])

    const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize))
    const current = Math.min(page, pageCount)
    const visible = sorted.slice((current - 1) * pageSize, current * pageSize)
    const toggleSort = (key) => {
        setSort((prev) =>
            prev?.key === key ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' })
    }
    const arrow = (key) => (sort?.key === key ? (sort.dir === 'asc' ? '\u2191' : '\u2193') : '')
    return (
        <>
            <Table responsive striped hover align="middle">
                <thead>
                    <tr>
                        {columns.map((col) => {
                            const sortable = col.sortable !== false && col.key
                            return (
                                <th key={col.title}
                                    className={col.className}
                                    style={sortable ? { cursor: 'pointer', whiteSpace: 'nowrap' } : undefined}
                                    onClick={sortable ? () => toggleSort(col.key) : undefined}
                                >
                                    {col.title}
                                    {sortable && arrow(col.key)}
                                </th>
                            )
                        })}
                    </tr>
                </thead>
                <tbody>
                    {visible.length === 0 && (
                        <tr>
                            <td colSpan={columns.length} className="text-center text-muted py-4">
                                {emptyText}
                            </td>
                        </tr>
                    )}
                    {visible.map((row) => (
                        <tr key={row[rowKey]}>
                            {columns.map((col) => (
                                <td key={col.title} className={col.className}>
                                    {col.render ? col.render(row) : row[col.key]}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </Table>
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
                <div className="d-flex align-items-center gap-2 small text-muted">
                    <span>Jami: {rows.length}</span>
                    <Form.Select
                    size="sm"
                    style={{width: 'auto'}}
                    value={pageSize}
                    onChange={(e) => {
                        setPageSize(Number(e.target.value))
                        setPage(1)
                    }}>
                        {pageSizeOption.map((n) => (
                            <option key={n} value={n}>{n} ta</option>
                        ))}
                    </Form.Select>
                </div>
                <Pagination size="sm" className="mb-0">
                    <Pagination.Prev disabled={current === 1} onClick={() => setPage(current - 1)}/>
                    <Pagination.Item active>{current} / {pageCount}</Pagination.Item>
                    <Pagination.Next disabled={current === pageCount} onClick={() => setPage(current + 1)}/>
                </Pagination>
            </div>
        </>
    )
}
export default DataTable