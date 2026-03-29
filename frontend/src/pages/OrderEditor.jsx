// pages/OrderEditor.jsx

import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Layout from '../components/Layout';
import OrderForm from '../features/orders/OrderForm';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';

const OrderEditor = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const isEditing = !!id;
    
    const { user: currentUser } = useAuth();
    
    const { orders, products, addOrder, updateOrder, isLoading } = useData();

    const [initialData, setInitialData] = useState(null);

    useEffect(() => {
        if (isEditing && !isLoading) {
            const order = orders.find(o => o.id === Number(id));
            if (order) {
                setInitialData(order);
            } else {
                alert('Заказ не найден');
                navigate('/orders');
            }
        }
    }, [id, isEditing, orders, isLoading, navigate]);

    const handleSubmit = async (formData) => {
        try {
            if (isEditing) {
                await updateOrder(id, formData);
                alert('Заказ успешно обновлен');
            } else {
                await addOrder(formData);
                alert('Заказ успешно добавлен');
            }
            navigate('/orders');
        } catch (error) {
            alert(`Ошибка при сохранении заказа: ${error.message}`);
        }
    };

    if (currentUser?.role !== 'Администратор') {
        return <Layout pageTitle="Доступ запрещен"><p>Только администратор может управлять заказами.</p></Layout>;
    }

    if (isLoading || (isEditing && !initialData)) {
        return <Layout pageTitle="Загрузка..."><p>Загрузка данных...</p></Layout>;
    }

    return (
        <Layout pageTitle={isEditing ? "Редактирование заказа" : "Добавление заказа"}>
            <OrderForm 
                initialData={initialData} 
                products={products}
                onSubmit={handleSubmit} 
                onCancel={() => navigate('/orders')} 
            />
        </Layout>
    );
};

export default OrderEditor;