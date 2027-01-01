import { createContext, useContext, useRef, useState, useCallback, useMemo } from "react";
import { Alert } from "react-bootstrap";

const AlertContext = createContext(null);

export function AlertProvider({ children }) {
    const [alert, setAlert] = useState([])
    const nextId = useRef(1)

    const dismiss = useCallback((id) => {
        setAlert((prev) => prev.filter((a) => a.id !== id))
    }, [])

    const show = useCallback((variant, message, duration = 4000) => {
        const id = nextId.current++
        setAlert((prev) => [...prev, { id, variant, message }])
        if (duration) setTimeout(() => dismiss(id), duration)
    }, [dismiss])

    const value = useMemo(() => ({
        show,
        dismiss,
        success: (message) => show('success', message),
        error: (message) => show('danger', message, 6000),
        info: (message) => show('info', message),
    }), [show, dismiss])

    return (
        <AlertContext.Provider value={value}>
            {children}
            <div style={{
                position: 'fixed',
                top: 70,
                right: 16,
                zIndex: 1080,
                width: 'min(360px, calc(100vw - 32px))',
            }}>
                {alert.map((a) => (
                    <Alert key={a.id} variant={a.variant} dismissible onClose={() => dismiss(a.id)}>
                        {a.message}
                    </Alert>
                ))}
            </div>
        </AlertContext.Provider>
    )
}

export function useAlert() {
    return useContext(AlertContext)
}