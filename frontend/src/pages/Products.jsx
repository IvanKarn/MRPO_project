import React from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import ProductList from '../features/products/ProductList';
import FilterBar from '../features/products/FilterBar';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';

const Products = () => {
    const navigate = useNavigate();
    const { user: currentUser } = useAuth();
    const role = currentUser?.role || 'Guest';

    const {
        processedProducts,
        suppliers,
        isLoading,
        deleteProduct,
        setSearchQuery,
        setSupplierFilter,
        setSortOrder
    } = useData();

    const handleDelete = async (article) => {
        if (window.confirm('Вы уверены, что хотите удалить этот товар?')) {
            try {
                await deleteProduct(article);
            } catch (error) {
                alert(`Ошибка удаления: ${error.message}`);
            }
        }
    };

    const hasAdvancedAccess = role === 'Менеджер' || role === 'Администратор';
    const isAdmin = role === 'Администратор';

    if (isLoading) {
        return <Layout pageTitle="Список товаров"><p>Загрузка товаров...</p></Layout>;
    }

    return (
        <Layout pageTitle="Список товаров">
            {hasAdvancedAccess && (
                <FilterBar 
                    suppliersList={suppliers}
                    onSearchChange={setSearchQuery}
                    onSupplierFilterChange={setSupplierFilter}
                    onSortChange={setSortOrder}
                    isAdmin={isAdmin}
                    isManager={role === 'Менеджер'}
                    onAddProductClick={() => navigate('/products/add')}
                    onNavigateOrdersClick={() => navigate('/orders')}
                />
            )}

            <ProductList 
                products={processedProducts} 
                userRole={role}
                onEditProduct={(product) => navigate(`/products/edit/${product.article}`)}
                onDeleteProduct={handleDelete}
            />
        </Layout>
    );
};

export default Products;