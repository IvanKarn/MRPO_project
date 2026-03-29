import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DataProvider } from './context/DataContext';

import Login from './pages/Login';
import Products from './pages/Products';
import ProductEditor from './pages/ProductEditor';
import Orders from './pages/Orders';
import OrderEditor from './pages/OrderEditor';

const ProtectedRoute = ({ children }) => {
    const { user } = useAuth();
    if (!user) return <Navigate to="/" replace />;
    return children;
};

const AppRoutes = () => {
    const { user } = useAuth();

    return (
        <Routes>
            <Route path="/" element={user ? <Navigate to="/products" /> : <Login />} />
            
            <Route path="/products" element={<ProtectedRoute><Products /></ProtectedRoute>} />
            <Route path="/products/add" element={<ProtectedRoute><ProductEditor /></ProtectedRoute>} />
            <Route path="/products/edit/:article" element={<ProtectedRoute><ProductEditor /></ProtectedRoute>} />
            
            <Route path="/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
            <Route path="/orders/add" element={<ProtectedRoute><OrderEditor /></ProtectedRoute>} />
            <Route path="/orders/edit/:id" element={<ProtectedRoute><OrderEditor /></ProtectedRoute>} />
        </Routes>
    );
};

const App = () => {
    return (
        <AuthProvider>
            <DataProvider>
                <BrowserRouter>
                    <AppRoutes />
                </BrowserRouter>
            </DataProvider>
        </AuthProvider>
    );
};

export default App;