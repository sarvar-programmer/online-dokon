import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import { AlertProvider } from './components/context/AlertContext.jsx';
import App from './App';
import { CartProvider } from './components/context/CartContext.jsx'
import { AuthProvider } from './components/context/AuthContext.jsx';
createRoot(document.getElementById('root')).render(
    <StrictMode>
        <BrowserRouter>
            <AlertProvider>
                <AuthProvider>
                    <CartProvider>
                        <App />
                    </CartProvider>
                </AuthProvider>
            </AlertProvider>
        </BrowserRouter>
    </StrictMode>
)
