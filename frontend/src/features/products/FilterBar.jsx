import React from 'react';

const FilterBar = ({ 
    onSearchChange, 
    onSupplierFilterChange, 
    onSortChange, 
    suppliersList = [],
    isAdmin,
    isManager,
    onAddProductClick,
    onNavigateOrdersClick
}) => {
    
    return (
        <div className="controls-panel">
            <input 
                type="text"
                placeholder="Поиск товаров..." 
                onChange={(e) => onSearchChange(e.target.value)} 
                style={{ width: '250px' }} 
            />
            
            <select onChange={(e) => onSupplierFilterChange(e.target.value)}>
                <option value="all">Все поставщики</option>
                {suppliersList.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            
            <select onChange={(e) => onSortChange(e.target.value)}>
                <option value="asc">Сортировка (Кол-во: по возрастанию)</option>
                <option value="desc">Сортировка (Кол-во: по убыванию)</option>
            </select>

            {isAdmin && (
                <button className="btn" onClick={onAddProductClick}>Добавить товар</button>
            )}
            
            {(isAdmin || isManager) && (
                <button className="btn" onClick={onNavigateOrdersClick}>Перейти к заказам</button>
            )}
        </div>
    );
};

export default FilterBar;