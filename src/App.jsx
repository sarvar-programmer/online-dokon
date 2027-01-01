import { Routes, Route } from "react-router-dom";
import Home from "./components/page/Home";
import NotFound from "./components/page/NotFound";
import ProductDetail from "./components/page/ProductDetail";
import Cart from './components/page/Cart.jsx'
import Checkout from "./components/page/Checkout.jsx";
import OrderSuccess from "./components/page/OrderSuccess.jsx";
import Login from "./components/page/Login.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import CustomerRoute from "./components/CustomerRoute.jsx";
import ShopLayout from "./components/layout/ShopLayout.jsx";
import AdminLayout from "./components/layout/AdminLayout.jsx";
import Dashboard from "./components/page/admin/Dashboard.jsx";
import Registr from "./components/page/Registr.jsx"
import ForgotPassword from "./components/page/ForgotPassword.jsx";
import ChangePassword from "./components/page/ChangePassword.jsx";
import MyOrders from "./components/page/MyOrders.jsx";
import AdminProducts from "./components/page/admin/AdminProducts.jsx";
import AdminOrders from "./components/page/admin/AdminOrders.jsx";
import AdminCategories from "./components/page/admin/AdminCategories.jsx";
import AdminCustomers from "./components/page/admin/AdminCustomers.jsx";
import AdminCustomerDetail from "./components/page/admin/AdminCustomerDetail.jsx";
import AdminLogs from "./components/page/admin/AdminLogs.jsx";

const App = () => {
  return(
      <Routes>
        <Route element={<ShopLayout/>}>
          <Route path="/login" element={<Login/>}/>
          <Route path="/register" element={<Registr/>}/> 
          <Route path="/forgot" element={<ForgotPassword/>}/>
          <Route element={<CustomerRoute/>}>
            <Route path="/" element={<Home/>}/>
            <Route path="/products/:id" element={<ProductDetail/>}/>
            <Route path="/cart" element={<Cart/>}/>
            <Route element={<ProtectedRoute/>}>
              <Route path="/checkout" element={<Checkout/>}/>
              <Route path="/success/:id" element={<OrderSuccess/>}/>
              <Route path="/orders" element={<MyOrders/>}/>
              <Route path="/password" element={<ChangePassword/>}/>
            </Route>
            <Route path="*" element={<NotFound/>}/>
          </Route>
        </Route>
        <Route element={<ProtectedRoute adminOnly/>}>
          <Route path="/admin" element={<AdminLayout/>}>
            <Route index element={<Dashboard/>}/>
            <Route path="orders" element={<AdminOrders/>}/>
            <Route path="products" element={<AdminProducts/>}/>
            <Route path="products/:id" element={<ProductDetail preview/>}/>
            <Route path="categories" element={<AdminCategories/>}/>
            <Route path="customers" element={<AdminCustomers/>}/>
            <Route path="customers/:id" element={<AdminCustomerDetail/>}/>
            <Route path="logs" element={<AdminLogs/>}/>
            <Route path="*" element={<NotFound/>}/>
          </Route>
        </Route>
      </Routes>
  )  
} 
export default App;
