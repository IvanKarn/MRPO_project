import React from 'react';
import placeholderImg from '../../assets/picture.png';

const ProductCard = ({ product, userRole, onEdit, onDelete }) => {
    const { 
        article, name, category, description, 
        manufacturer, supplier, price, unit, 
        stock, discount, image 
    } = product;
    let cardClass = "item-card";
    if (stock === 0) {
        cardClass += " out-of-stock";
    } else if (discount > 15) {
        cardClass += " discount-high";
    }

    const hasDiscount = discount > 0;
    const finalPrice = hasDiscount ? (price - (price * discount / 100)).toFixed(2) : price;

    const isAdmin = userRole === 'Администратор';

    return (
        <div className={cardClass}>
            <div className="item-photo">
                <img src={image || placeholderImg} alt="Фото" />
            </div>
            
            <div className="item-details">
                <h3>{category} | {name}</h3>
                <p>Артикул: {article} | Категория: {category}</p>
                <p>Производитель: {manufacturer} | Поставщик: {supplier}</p>
                <p>Описание: {description}</p>
                <p>
                    Цена:{' '}
                    {hasDiscount ? (
                        <>
                            <span className="old-price" style={{ color: (discount > 15 && stock !== 0) ? '#FFB6C1' : 'red' }}>
                                {price} руб.
                            </span>
                            <span className="new-price" style={{ color: (discount > 15 && stock !== 0) ? '#FFF' : '#000' }}>
                                {finalPrice} руб.
                            </span>
                        </>
                    ) : (
                        <span>{price} руб.</span>
                    )}
                </p>
                <p>Единица измерения: {unit} | 
                    {stock === 0 ? <strong> Количество на складе: 0</strong> : ` Количество на складе: ${stock}`}
                </p>

                {isAdmin && (
                    <div className="card-actions">
                        <button className="btn" onClick={() => onEdit(product)} style={{ marginRight: '10px' }}>Редактировать</button>
                        <button onClick={() => onDelete(product.article)}>Удалить</button>
                    </div>
                )}
            </div>

            <div className="item-discount" style={{ borderLeftColor: discount > 15 && stock !== 0 ? '#fff' : '#000' }}>
                <div>
                    {discount}%<br/>
                    <span style={{ fontSize: '14px', fontWeight: 'normal' }}>скидка</span>
                </div>
            </div>
        </div>
    );
};

export default ProductCard;