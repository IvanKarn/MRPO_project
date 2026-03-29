import React from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import OrderList from '../features/orders/OrderList';
import Button from '../components/UI/Button';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext'; // Используем контекст

const Orders = () => {
    const navigate = useNavigate();
    const { user: currentUser } = useAuth();
    const role = currentUser?.role || 'Guest';

    // Получаем данные и функцию удаления из контекста
    const { orders, isLoading, deleteOrder } = useData();

    const handleDelete = async (id) => {
        if (window.confirm('Удалить этот заказ? Это действие необратимо.')) {
            try {
                await deleteOrder(id);
            } catch (error) {
                alert(`Не удалось удалить заказ: ${error.message}`);
            }
        }
    };

    const isAdmin = role === 'Администратор';

    if (role !== 'Менеджер' && role !== 'Администратор') {
        return <Layout pageTitle="Доступ запрещен"><p>Нет прав для просмотра заказов.</p></Layout>;
    }

    if (isLoading) {
        return <Layout pageTitle="Загрузка..."><p>Загрузка заказов...</p></Layout>;
    }

    return (
        <Layout pageTitle="Список заказов">
            <div className="controls-panel" style={{ display: 'flex', gap: '15px', marginBottom: '20px', padding: '10px', backgroundColor: '#f9f9f9' }}>
                <Button onClick={() => navigate('/products')} style={{ backgroundColor: '#ccc' }}>Назад к товарам</Button>
                {isAdmin && (
                    <Button onClick={() => navigate('/orders/add')}>Добавить заказ</Button>
                )}
            </div>

            <OrderList 
                orders={orders} 
                isAdmin={isAdmin}
                onEditOrder={(order) => navigate(`/orders/edit/${order.id}`)}
                onDeleteOrder={handleDelete}
            />
        </Layout>
    );
};

export default Orders;