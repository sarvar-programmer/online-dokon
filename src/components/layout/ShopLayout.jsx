import { Outlet } from 'react-router-dom'
import AppNavbar from '../AppNavbar'

const ShopLayout = () => (
    <>
        <AppNavbar />
        <Outlet />
    </>
)
export default ShopLayout
