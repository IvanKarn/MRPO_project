import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Layout from '../components/Layout';
import ProductForm from '../features/products/ProductForm';
import { ProductsAPI } from '../api/services';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';

const ProductEditor = () => {
    const navigate = useNavigate();
    const { article } = useParams();
    const isEditing = !!article;
    
    const { user: currentUser } = useAuth();
    const { addProduct, updateProduct } = useData(); 

    const [initialData, setInitialData] = useState(null);
    const [loading, setLoading] = useState(isEditing);

    useEffect(() => {
        if (isEditing) {
            const fetchProduct = async () => {
                try {
                    setLoading(true);
                    const productData = await ProductsAPI.getOne(article);
                    setInitialData(productData);
                } catch (error) {
                    console.error("Ошибка при загрузке товара:", error);
                    alert('Товар не найден или произошла ошибка при загрузке.');
                    navigate('/products');
                } finally {
                    setLoading(false);
                }
            };
            fetchProduct();
        }
    }, [article, isEditing, navigate]);

    const handleSubmit = async (formData, selectedFile) => {
        try {
            const finalData = { ...formData };

            if (selectedFile) {
                const newImagePath = await ProductsAPI.uploadImage(selectedFile, initialData?.image);
                finalData.image = newImagePath;
            }

            if (isEditing) {
                await updateProduct(article, finalData);
                alert('Товар успешно обновлен');
            } else {
                await addProduct(finalData);
                alert('Новый товар успешно добавлен');
            }
            navigate('/products');
        } catch (error) {
            alert(`Ошибка при сохранении товара: ${error.message}`);
        }
    };

    if (currentUser?.role !== 'Администратор') {
        return <Layout pageTitle="Доступ запрещен"><p>У вас нет прав для просмотра этой страницы.</p></Layout>;
    }

    if (loading) return <Layout pageTitle="Загрузка..."><p>Загрузка данных...</p></Layout>;

    return (
        <Layout pageTitle={isEditing ? "Редактирование товара" : "Добавление товара"}>
            <ProductForm 
                initialData={initialData} 
                onSubmit={handleSubmit} 
                onCancel={() => navigate('/products')} 
            />
        </Layout>
    );
};

export default ProductEditor;