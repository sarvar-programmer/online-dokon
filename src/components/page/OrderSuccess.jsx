import { useParams, Link } from "react-router-dom";
import { Alert } from "react-bootstrap";
const OrderSuccess = () => {
    const { id } = useParams()
    return(
        <Alert variant="success" className="text-center py-5">
            <h2>Buyurma qabul qilindi!</h2>
            <p className="mb-4">
                Buyurtma raqamingiz: <strong>#{id}</strong>. Tez orada siz bilan bog'lanamiz.
            </p>
            <Link to="/">Xardni davom ettirish</Link>
        </Alert>
    )
}
export default OrderSuccess;