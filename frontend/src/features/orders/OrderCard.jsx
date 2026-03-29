import React from 'react';
import Button from '../../components/UI/Button';

const OrderCard = ({ order, isAdmin, onEdit, onDelete }) => {
    return (
        <div style={{ display: 'flex', border: '1px solid #ccc', marginBottom: '15px', padding: '15px' }}>
            <div style={{ flex: 1 }}>
                <h3 style={{ margin: '0 0 10px 0' }}>Заказ № {order.number}</h3>
                <p><strong>Статус заказа:</strong> {order.status}</p>
                <p><strong>Адрес пункта выдачи:</strong> {order.address}</p>
                <p><strong>Дата заказа:</strong> {order.orderDate}</p>
                <p><strong>ФИО клиента:</strong> {order.clientName}</p>
                <p><strong>Код для получения:</strong> {order.pickupCode}</p>
                
                <div style={{ marginTop: '15px', backgroundColor: '#f9f9f9', padding: '10px', border: '1px solid #ddd' }}>
                    <strong>Товары в заказе:</strong>
                    <ul style={{ margin: '5px 0 0 20px', padding: 0 }}>
                        {order.items && order.items.map((item, index) => (
                            <li key={index}>
                                Артикул: <strong>{item.article}</strong> — {item.count} шт.
                            </li>
                        ))}
                    </ul>
                </div>
                
                {isAdmin && (
                    <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
                        <Button onClick={() => onEdit(order)}>Редактировать</Button>
                        <Button onClick={() => onDelete(order.id)} style={{ backgroundColor: '#FF6347', color: '#FFF' }}>Удалить</Button>
                    </div>
                )}
            </div>
            
            <div style={{ width: '150px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', borderLeft: '1px solid #ccc' }}>
                <span style={{ color: '#666' }}>Дата доставки</span>
                <strong style={{ fontSize: '18px', marginTop: '10px', textAlign: 'center' }}>{order.deliveryDate}</strong>
            </div>
        </div>
    );
};

export default OrderCard;