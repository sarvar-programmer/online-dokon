import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../components/context/AuthContext";
import { useAlert } from "../components/context/AlertContext";

export function useRequireAuth() {
    const { user } = useAuth()
    const toast = useAlert()
    const navigate = useNavigate()
    const location = useLocation()

    return () => {
        if (user) return true
        toast.info("Savatga qo'shish uchu tizimga kirish kerak")
        navigate('/login', { state: {from: location} })
        return false
    }
}