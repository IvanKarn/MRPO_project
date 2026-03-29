import React, { useState, useEffect } from 'react';
import Input from '../../components/UI/Input';
import Select from '../../components/UI/Select';
import Button from '../../components/UI/Button';
import { DictionariesAPI } from '../../api/services';

const OrderForm = ({ initialData = null, products = [], onSubmit, onCancel }) => {
    const isEditing = !!initialData;
    
    const [statuses, setStatuses] = useState([]);
    const [pickupPoints, setPickupPoints] = useState([]);
    const [users, setUsers] = useState([]);

    const [formData, setFormData] = useState({
        userId: initialData?.userId || '',
        status: initialData?.status || '',
        address: initialData?.address || '',
        orderDate: initialData?.orderDate || new Date().toISOString().split('T')[0],
        deliveryDate: initialData?.deliveryDate || '',
        pickupCode: initialData?.pickupCode || '',
        items: initialData?.items && initialData.items.length > 0 
               ? initialData.items 
               : [{ article: '', count: 1 }]
    });

    useEffect(() => {
        const fetchDictionaries = async () => {
            try {
                const [fetchedStatuses, fetchedPoints, fetchedUsers] = await Promise.all([
                    DictionariesAPI.getOrderStatuses(),
                    DictionariesAPI.getPickupPoints(),
                    DictionariesAPI.getUsers()
                ]);
                
                setStatuses(fetchedStatuses.map(s => ({ value: s, label: s })));
                setPickupPoints(fetchedPoints.map(p => ({ value: p, label: p })));
                setUsers(fetchedUsers.map(u => ({ value: u.id, label: u.fullName })));
                
                if (!isEditing) {
                    setFormData(prev => ({ 
                        ...prev, 
                        status: prev.status || fetchedStatuses[0],
                        address: prev.address || fetchedPoints[0],
                        userId: prev.userId || (fetchedUsers.length > 0 ? fetchedUsers[0].id : '')
                    }));
                }
            } catch (error) {
                console.error("Ошибка загрузки справочников заказов", error);
            }
        };

        fetchDictionaries();
    }, [isEditing]);

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleItemChange = (index, field, value) => {
        const newItems = [...formData.items];
        newItems[index][field] = value;
        setFormData(prev => ({ ...prev, items: newItems }));
    };

    const addItem = () => {
        setFormData(prev => ({ ...prev, items: [...prev.items, { article: '', count: 1 }] }));
    };

    const removeItem = (index) => {
        if (formData.items.length === 1) return;
        const newItems = formData.items.filter((_, i) => i !== index);
        setFormData(prev => ({ ...prev, items: newItems }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        
        if (formData.items.some(item => !item.article || item.count < 1)) {
            alert("Пожалуйста, выберите товары и укажите количество (минимум 1 шт).");
            return;
        }

        onSubmit(formData);
    };

    const productOptions = [
        { value: '', label: '-- Выберите товар --' },
        ...products.map(p => ({ value: p.article, label: `${p.article} - ${p.name}` }))
    ];

    return (
        <form onSubmit={handleSubmit} style={{ maxWidth: '600px', margin: '0 auto' }}>
            
            <Select 
                label="Клиент" 
                value={formData.userId}
                onChange={(e) => handleChange('userId', e.target.value)}
                options={[{ value: '', label: '-- Выберите клиента --' }, ...users]} 
                required
            />

            <Select 
                label="Статус заказа" 
                value={formData.status}
                onChange={(e) => handleChange('status', e.target.value)}
                options={statuses} 
            />

            <Select 
                label="Пункт выдачи" 
                value={formData.address}
                onChange={(e) => handleChange('address', e.target.value)}
                options={pickupPoints} 
                required
            />

            <div style={{ display: 'flex', gap: '10px' }}>
                <Input label="Дата заказа" type="date" value={formData.orderDate} onChange={(e) => handleChange('orderDate', e.target.value)} required style={{ flex: 1 }} />
                <Input label="Дата доставки" type="date" value={formData.deliveryDate} onChange={(e) => handleChange('deliveryDate', e.target.value)} required style={{ flex: 1 }} />
            </div>

            <Input label="Код для получения (число)" type="number" value={formData.pickupCode} onChange={(e) => handleChange('pickupCode', e.target.value)} required />

            <div style={{ marginTop: '20px', borderTop: '2px solid #000', paddingTop: '15px' }}>
                <h3 style={{ margin: '0 0 10px 0' }}>Товары в заказе</h3>
                {formData.items.map((item, index) => (
                    <div key={index} style={{ display: 'flex', gap: '10px', alignItems: 'end', marginBottom: '10px' }}>
                        
                        <Select 
                            label={`Товар ${index + 1}`} 
                            value={item.article} 
                            onChange={(e) => handleItemChange(index, 'article', e.target.value)} 
                            options={productOptions}
                            required 
                            style={{ flex: 2 }} 
                        />

                        <Input 
                            label="Кол-во" 
                            type="number" 
                            min="1"
                            value={item.count} 
                            onChange={(e) => handleItemChange(index, 'count', e.target.value)} 
                            required 
                            style={{ flex: 1 }} 
                        />
                        <Button 
                            type="button" 
                            onClick={() => removeItem(index)} 
                            style={{ backgroundColor: '#FF6347', color: '#FFF', height: '38px', marginBottom: '15px' }}
                            disabled={formData.items.length === 1}
                        >
                            X
                        </Button>
                    </div>
                ))}
                <Button type="button" onClick={addItem} style={{ width: '100%', backgroundColor: '#87CEFA' }}>
                    + Добавить еще товар
                </Button>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', margin: '30px 0' }}>
                <Button type="submit">Сохранить заказ</Button>
                <Button type="button" onClick={onCancel} style={{ backgroundColor: '#ccc' }}>Отмена</Button>
            </div>
        </form>
    );
};

export default OrderForm;