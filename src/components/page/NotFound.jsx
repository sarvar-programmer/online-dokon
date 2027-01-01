import { Link } from "react-router-dom";

const NotFound = () =>{
   return(
    <div className="text-center py-5">
        <h1 className="display-1">404</h1>
        <p>bunday sahifa topilmadi</p>
        <Link to="/">Bosh sahifaga qaytish</Link>
    </div>
   )
}
export default NotFound;