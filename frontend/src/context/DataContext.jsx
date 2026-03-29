import React, { createContext, useState, useEffect, useContext, useMemo } from 'react';
import { ProductsAPI, OrdersAPI, DictionariesAPI } from '../api/services';

const DataContext = createContext();

export const DataProvider = ({ children }) => {
    const [products, setProducts] = useState([]);
    const [orders, setOrders] = useState([]);
    const [suppliers, setSuppliers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    const [searchQuery, setSearchQuery] = useState('');
    const [supplierFilter, setSupplierFilter] = useState('all');
    const [sortOrder, setSortOrder] = useState('asc');

    const fetchData = async () => {
        setIsLoading(true);
        try {
            const [productsData, ordersData, suppliersData] = await Promise.all([
                ProductsAPI.getAll(),
                OrdersAPI.getAll(),
                DictionariesAPI.getSuppliers()
            ]);
            setProducts(productsData);
            setOrders(ordersData);
            setSuppliers(suppliersData);
        } catch (error) {
            console.error("Ошибка при загрузке данных:", error);
            alert("Не удалось загрузить данные с сервера.");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const processedProducts = useMemo(() => {
        let result = [...products];

        if (supplierFilter !== 'all') {
            result = result.filter(p => p.supplier === supplierFilter);
        }

        if (searchQuery) {
            const q = searchQuery.toLowerCase();
            result = result.filter(p => {
                const combinedText = `${p.name} ${p.article} ${p.description} ${p.manufacturer} ${p.supplier}`.toLowerCase();
                return combinedText.includes(q);
            });
        }

        result.sort((a, b) => {
            if (sortOrder === 'asc') return a.stock - b.stock;
            if (sortOrder === 'desc') return b.stock - a.stock;
            return 0;
        });

        return result;
    }, [products, searchQuery, supplierFilter, sortOrder]);

    const addProduct = async (productData) => {
        const response = await ProductsAPI.create(productData);
        if (response.success) {
            setProducts(prev => [...prev, { ...productData, id: response.id }]);
        }
    };

    const updateProduct = async (article, productData) => {
        await ProductsAPI.update(article, productData);
        setProducts(prev => prev.map(p => p.article === article ? { ...p, ...productData } : p));
    };

    const deleteProduct = async (article) => {
        await ProductsAPI.delete(article);
        setProducts(prev => prev.filter(p => p.article !== article));
    };

    const addOrder = async (orderData) => {
        const response = await OrdersAPI.create(orderData);
        if (response.success) {
            setOrders(prev => [...prev, { ...orderData, id: response.id }]);
        }
    };

    const updateOrder = async (id, orderData) => {
        const response = await OrdersAPI.update(id, orderData);
        if (response.success) {
            setOrders(prev => prev.map(o => o.id === Number(id) ? { ...orderData, id: Number(id) } : o));
        }
    };

    const deleteOrder = async (id) => {
        const response = await OrdersAPI.delete(id);
        if (response.success) {
            setOrders(prev => prev.filter(o => o.id !== id));
        }
    };

    return (
        <DataContext.Provider value={{
            products,
            processedProducts,
            orders,
            suppliers,
            isLoading,
            addProduct, updateProduct, deleteProduct,
            addOrder, updateOrder, deleteOrder,
            searchQuery, setSearchQuery,
            supplierFilter, setSupplierFilter,
            sortOrder, setSortOrder
        }}>
            {children}
        </DataContext.Provider>
    );
};

export const useData = () => {
    const context = useContext(DataContext);
    if (!context) {
        throw new Error("useData должен использоваться внутри DataProvider");
    }
    return context;
};