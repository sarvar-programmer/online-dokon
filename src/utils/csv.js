const cell = (value) => {
    let text = String(value ?? '')
    const isPhone = /^\+[\d ]+$/.test(text)
    if (/^[=+\-@\t\r]/.test(text) && !isPhone) text = `'${text}`
    return `"${text.replace(/"/g, '""')}"`
}

export function downloadCsv(filename, columns, rows) {
    const lines = [
        columns.map((c) => cell(c.title)),
        ...rows.map((row) => columns.map((c) => cell(c.value(row)))),
    ]
    const text = '\uFEFF' + lines.map((line) => line.join(';')).join('\r\n')
    const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
}
