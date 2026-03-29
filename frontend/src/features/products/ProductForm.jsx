// features/products/ProductForm.jsx

import React, { useState, useEffect } from 'react';
import Input from '../../components/UI/Input';
import Select from '../../components/UI/Select';
import Button from '../../components/UI/Button';
import { DictionariesAPI } from '../../api/services';

const ProductForm = ({ initialData = null, onSubmit, onCancel }) => {
    const isEditing = !!initialData;
    
    const [categories, setCategories] = useState([]);
    const [manufacturers, setManufacturers] = useState([]);
    const [suppliers, setSuppliers] = useState([]);
    const [productNames, setProductNames] = useState([]);
    const [units, setUnits] = useState([]);
    
    const [selectedFile, setSelectedFile] = useState(null);

    const [formData, setFormData] = useState({
        article: initialData?.article || '',
        name: initialData?.name || '',
        category: initialData?.category || '', 
        description: initialData?.description || '',
        manufacturer: initialData?.manufacturer || '',
        supplier: initialData?.supplier || '',
        price: initialData?.price || 0,
        unit: initialData?.unit || '',
        stock: initialData?.stock || 0,
        discount: initialData?.discount || 0,
        image: initialData?.image || null
    });

    useEffect(() => {
        const fetchDictionaries = async () => {
            try {
                const [cats, mans, sups, pNames, unities] = await Promise.all([
                    DictionariesAPI.getCategories(),
                    DictionariesAPI.getManufacturers(),
                    DictionariesAPI.getSuppliers(),
                    DictionariesAPI.getProductNames(),
                    DictionariesAPI.getUnits()
                ]);
                
                setCategories(cats.map(c => ({ value: c, label: c })));
                setManufacturers(mans.map(m => ({ value: m, label: m })));
                setSuppliers(sups.map(s => ({ value: s, label: s })));
                setProductNames(pNames.map(n => ({ value: n, label: n })));
                setUnits(unities.map(u => ({ value: u, label: u })));

                if (!isEditing) {
                    setFormData(prev => ({
                        ...prev,
                        category: prev.category || cats[0],
                        manufacturer: prev.manufacturer || mans[0],
                        supplier: prev.supplier || sups[0],
                        name: prev.name || pNames[0],
                        unit: prev.unit || unities[0]
                    }));
                }
            } catch (error) {
                console.error("Ошибка загрузки справочников", error);
            }
        };

        fetchDictionaries();
    }, [isEditing]);

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };
    
    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            setSelectedFile(e.target.files[0]);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (formData.price < 0 || formData.stock < 0) {
            alert('Ошибка: Цена и количество не могут быть отрицательными!');
            return;
        }
        onSubmit(formData, selectedFile);
    };

    return (
        <form onSubmit={handleSubmit} style={{ maxWidth: '600px', margin: '0 auto' }}>
            <Input 
                label="Артикул (только чтение при ред.)" 
                value={formData.article}
                readOnly={isEditing}
                style={{ backgroundColor: isEditing ? '#eee' : '#fff' }}
                onChange={(e) => !isEditing && handleChange('article', e.target.value)}
                required
            />
            
            <div className="form-group">
                <label>Фото товара (до 300х200px):</label>
                <input type="file" accept="image/*" onChange={handleFileChange} />
                {formData.image && !selectedFile && <p>Текущее фото: {formData.image.split('/').pop()}</p>}
                {selectedFile && <p>Новое фото: {selectedFile.name}</p>}
            </div>

            <Select 
                label="Наименование товара" 
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                options={productNames}
                required 
            />

            <Select 
                label="Категория товара" 
                value={formData.category}
                onChange={(e) => handleChange('category', e.target.value)}
                options={categories} 
            />

            <div className="form-group">
                <label>Описание товара:</label>
                <textarea rows="3" value={formData.description} onChange={(e) => handleChange('description', e.target.value)} className="input-field"></textarea>
            </div>

            <Select 
                label="Производитель" 
                value={formData.manufacturer}
                onChange={(e) => handleChange('manufacturer', e.target.value)}
                options={manufacturers} 
            />

            <Select 
                label="Поставщик" 
                value={formData.supplier}
                onChange={(e) => handleChange('supplier', e.target.value)}
                options={suppliers}
                required
            />

            <div style={{ display: 'flex', gap: '10px' }}>
                <div style={{ flex: 1 }}>
                    <Input label="Цена (руб)" type="number" step="0.01" min="0" value={formData.price} onChange={(e) => handleChange('price', e.target.value)} required />
                </div>
                <div style={{ flex: 1 }}>
                    <Select 
                        label="Единица измерения" 
                        value={formData.unit}
                        onChange={(e) => handleChange('unit', e.target.value)}
                        options={units}
                        required 
                    />
                </div>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
                <div style={{ flex: 1 }}>
                    <Input label="Кол-во на складе" type="number" min="0" value={formData.stock} onChange={(e) => handleChange('stock', e.target.value)} required />
                </div>
                <div style={{ flex: 1 }}>
                    <Input label="Действующая скидка (%)" type="number" min="0" max="100" value={formData.discount} onChange={(e) => handleChange('discount', e.target.value)} required />
                </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', margin: '20px 0' }}>
                <Button type="submit">Сохранить</Button>
                <Button type="button" onClick={onCancel} style={{ backgroundColor: '#ccc' }}>Отмена</Button>
            </div>
        </form>
    );
};

export default ProductForm;