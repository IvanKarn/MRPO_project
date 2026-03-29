import React from 'react';
import OrderCard from './OrderCard';

const OrderList = ({ orders, isAdmin, onEditOrder, onDeleteOrder }) => {
    if (!orders || orders.length === 0) return <p>Заказов нет.</p>;

    return (
        <div>
            {orders.map(order => (
                <OrderCard 
                    key={order.id} 
                    order={order} 
                    isAdmin={isAdmin}
                    onEdit={onEditOrder}
                    onDelete={onDeleteOrder}
                />
            ))}
        </div>
    );
};

export default OrderList;