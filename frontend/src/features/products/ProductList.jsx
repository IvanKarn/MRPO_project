import React from 'react';
import ProductCard from './ProductCard';

const ProductList = ({ products, userRole, onEditProduct, onDeleteProduct }) => {
    if (!products || products.length === 0) {
        return <p>Товары не найдены.</p>;
    }

    return (
        <div className="product-list" style={{ marginTop: '20px' }}>
            {products.map(product => (
                <ProductCard 
                    key={product.article} 
                    product={product} 
                    userRole={userRole}
                    onEdit={onEditProduct}
                    onDelete={onDeleteProduct}
                />
            ))}
        </div>
    );
};

export default ProductList;