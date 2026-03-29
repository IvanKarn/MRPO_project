"""
CRUD module for backend.
"""

from typing import Optional

from fastapi import HTTPException
from sqlalchemy import asc, desc, or_
from sqlalchemy.orm import Session, joinedload

import models
import schemas


def get_user_by_login(db: Session, login: str):
    """Поиск пользователя по логину для авторизации."""
    query = db.query(models.User)
    query = query.filter(models.User.login == login)
    user = query.first()
    return user

def get_suppliers(db: Session):
    """Retrieve all suppliers from the database."""
    query = db.query(models.Supplier)
    result = query.all()
    return result

def get_categories(db: Session):
    """Retrieve all categories from the database."""
    query = db.query(models.Category)
    result = query.all()
    return result

def get_manufactories(db: Session):
    """Retrieve all manufactories from the database."""
    query = db.query(models.Manufactory)
    result = query.all()
    return result

def get_order_statuses(db: Session):
    """Retrieve all order statuses from the database."""
    query = db.query(models.OrderStatus)
    result = query.all()
    return result

def get_units(db: Session):
    """Retrieve all units from the database."""
    query = db.query(models.Unit)
    result = query.all()
    return result

def get_product_names(db: Session):
    """Retrieve all product names from the database."""
    query = db.query(models.ProductName)
    result = query.all()
    return result

def get_pickup_points(db: Session):
    """Retrieve all pickup points from the database."""
    query = db.query(models.PickUpPoint)
    result = query.all()
    return result

def get_supplier_id_by_name(db: Session, supplier_name: str) -> Optional[int]:
    """Retrieve a supplier's ID by its name."""
    supplier = db.query(models.Supplier).filter(
        models.Supplier.supplier_name == supplier_name
    ).first()
    return supplier.supplier_id if supplier else None

def get_category_id_by_name(db: Session, category_name: str) -> Optional[int]:
    """Retrieve a category's ID by its name."""
    category = db.query(models.Category).filter(
        models.Category.category_name == category_name
    ).first()
    return category.category_id if category else None

def get_manufactory_id_by_name(db: Session, manufacture_name: str) -> Optional[int]:
    """Retrieve a manufactory's ID by its name."""
    manufactory = db.query(models.Manufactory).filter(
        models.Manufactory.manufacture_name == manufacture_name
    ).first()
    return manufactory.manufacture_id if manufactory else None

def get_unit_id_by_name(db: Session, unit_name: str) -> Optional[int]:
    """Retrieve a unit's ID by its name."""
    unit = db.query(models.Unit).filter(
        models.Unit.unit_name == unit_name
    ).first()
    return unit.unit_id if unit else None

def get_product_name_id_by_name(db: Session, product_name: str) -> Optional[int]:
    """Retrieve a product name's ID by its name."""
    pname = db.query(models.ProductName).filter(
        models.ProductName.product_name == product_name
    ).first()
    return pname.product_name_id if pname else None

def get_pickup_point_id_by_address(db: Session, address: str) -> Optional[int]:
    """Retrieve a pickup point's ID by its address."""
    pickup = db.query(models.PickUpPoint).filter(
        models.PickUpPoint.address == address
    ).first()
    return pickup.pickup_point_id if pickup else None

def get_order_status_id_by_status(db: Session, status: str) -> Optional[int]:
    """Retrieve an order status's ID by its status string."""
    order_status = db.query(models.OrderStatus).filter(
        models.OrderStatus.status == status
    ).first()
    return order_status.order_status_id if order_status else None

def get_products(
    db: Session,
    search: Optional[str] = None,
    sort_by_stock: Optional[str] = None,
    supplier_id: Optional[int] = None
):
    """
    Получение списка товаров с поддержкой поиска, фильтрации и сортировки.
    """
    query = db.query(models.Product).options(
        joinedload(models.Product.name_rel),
        joinedload(models.Product.unit_rel),
        joinedload(models.Product.supplier_rel),
        joinedload(models.Product.manufacturer_rel),
        joinedload(models.Product.category_rel)
    )
    if supplier_id is not None:
        query = query.filter(models.Product.supplier_id == supplier_id)
    if search:
        search_term = f"%{search}%"
        query = query.join(models.Product.name_rel).filter(
            or_(
                models.Product.article.ilike(search_term),
                models.ProductName.product_name.ilike(search_term),
                models.Product.description.ilike(search_term)
            )
        )

    if sort_by_stock == "asc":
        query = query.order_by(asc(models.Product.count))
    elif sort_by_stock == "desc":
        query = query.order_by(desc(models.Product.count))

    return query.all()

def get_product_by_article(db: Session, article: str):
    """Retrieve a product by its article."""
    query = db.query(models.Product).options(
        joinedload(models.Product.name_rel),
        joinedload(models.Product.unit_rel),
        joinedload(models.Product.supplier_rel),
        joinedload(models.Product.manufacturer_rel),
        joinedload(models.Product.category_rel)
    )
    query = query.filter(models.Product.article == article)
    return query.first()

def create_product(db: Session, product: schemas.ProductCreate):
    """Добавление нового товара администратором."""
    product_name_id = get_product_name_id_by_name(db, product.product_name)
    unit_id = get_unit_id_by_name(db, product.unit)
    supplier_id = get_supplier_id_by_name(db, product.supplier)
    manufacturer_id = get_manufactory_id_by_name(db, product.manufacturer)
    category_id = get_category_id_by_name(db, product.category)

    if not all([product_name_id, unit_id, supplier_id, manufacturer_id, category_id]):
        raise HTTPException(
            status_code=400,
            detail="Одно или несколько справочных значений не найдены в базе данных"
        )

    product_data = product.model_dump()
    product_data['product_name_id'] = product_name_id
    product_data['unit_id'] = unit_id
    product_data['supplier_id'] = supplier_id
    product_data['manufacturer_id'] = manufacturer_id
    product_data['category_id'] = category_id
    product_data.pop('product_name', None)
    product_data.pop('unit', None)
    product_data.pop('supplier', None)
    product_data.pop('manufacturer', None)
    product_data.pop('category', None)

    db_product = models.Product(**product_data)
    db.add(db_product)
    db.commit()
    db.refresh(db_product)

    return db_product

def update_product(db: Session, article: str, product_update: schemas.ProductUpdate):
    """Редактирование существующего товара."""
    db_product = get_product_by_article(db, article)
    if db_product is None:
        return None

    update_data = product_update.model_dump(exclude_unset=True)

    # Преобразуем названия в ID для полей справочников
    if 'product_name' in update_data:
        update_data['product_name_id'] = get_product_name_id_by_name(
            db, update_data['product_name']
        )
        update_data.pop('product_name')
    if 'unit' in update_data:
        update_data['unit_id'] = get_unit_id_by_name(
            db, update_data['unit']
        )
        update_data.pop('unit')
    if 'supplier' in update_data:
        update_data['supplier_id'] = get_supplier_id_by_name(
            db, update_data['supplier']
        )
        update_data.pop('supplier')
    if 'manufacturer' in update_data:
        update_data['manufacturer_id'] = get_manufactory_id_by_name(
            db, update_data['manufacturer']
        )
        update_data.pop('manufacturer')
    if 'category' in update_data:
        update_data['category_id'] = get_category_id_by_name(
            db, update_data['category']
        )
        update_data.pop('category')

    for key, value in update_data.items():
        setattr(db_product, key, value)

    db.commit()
    db.refresh(db_product)

    return db_product

def delete_product(db: Session, article: str):
    """
    Удаление товара.
    Правило из ТЗ: Товар, который присутствует в заказе, удалить нельзя.
    """
    query_orders = db.query(models.OrderProduct)
    query_orders = query_orders.filter(models.OrderProduct.article == article)
    order_item = query_orders.first()
    if order_item is not None:
        return {"error": "Товар присутствует в заказе и не может быть удален"}

    db_product = get_product_by_article(db, article)

    if db_product is None:
        return {"error": "Товар не найден"}

    db.delete(db_product)
    db.commit()

    return {"success": True}

def get_orders(db: Session):
    """Получение списка всех заказов (для Менеджера и Администратора)."""
    query = db.query(models.Order).options(
        joinedload(models.Order.user),
        joinedload(models.Order.pickup_point),
        joinedload(models.Order.status),
        joinedload(models.Order.items)
    )
    result = query.all()
    return result

def get_order_by_id(db: Session, order_id: int):
    """Retrieve an order by its ID."""
    query = db.query(models.Order).options(
        joinedload(models.Order.user),
        joinedload(models.Order.pickup_point),
        joinedload(models.Order.status),
        joinedload(models.Order.items)
    )
    query = query.filter(models.Order.order_id == order_id)
    return query.first()

def delete_order(db: Session, order_id: int):
    """Удаление заказа администратором."""
    db_order = get_order_by_id(db, order_id)
    if db_order is None:
        return False

    db.delete(db_order)
    db.commit()

    return True

def create_order(db: Session, order: schemas.OrderCreate):
    """Создание нового заказа с проверкой пользователя"""

    if order.user_id is not None:
        user = get_user_by_id(db, order.user_id)
        if not user:
            raise HTTPException(
                status_code=400,
                detail="Указанный пользователь не найден в системе"
            )

    pickup_point_id = get_pickup_point_id_by_address(db, order.pickup_point_address)
    status_id = get_order_status_id_by_status(db, order.status)

    if not pickup_point_id or not status_id:
        raise HTTPException(
            status_code=400,
            detail="Пункт выдачи или статус не найдены в справочниках"
        )

    new_order = models.Order(
        user_id=order.user_id,
        order_date=order.order_date,
        delivery_date=order.delivery_date,
        pickup_point_id=pickup_point_id,
        status_id=status_id,
        pickup_code=order.pickup_code
    )
    db.add(new_order)
    db.commit()
    db.refresh(new_order)

    for item in order.items:
        order_product = models.OrderProduct(
            order_id=new_order.order_id,
            article=item.article,
            count=item.count
        )
        db.add(order_product)

    db.commit()
    db.refresh(new_order)
    return new_order



def update_order(db: Session, order_id: int, order_update: schemas.OrderUpdate):
    """Обновление существующего заказа с проверкой пользователя"""
    db_order = get_order_by_id(db, order_id)
    if not db_order:
        return None

    if order_update.user_id is not None:
        user = get_user_by_id(db, order_update.user_id)
        if not user:
            raise HTTPException(
                status_code=400,
                detail="Указанный пользователь не найден в системе"
            )
        db_order.user_id = order_update.user_id

    if order_update.order_date is not None:
        db_order.order_date = order_update.order_date

    if order_update.delivery_date is not None:
        db_order.delivery_date = order_update.delivery_date

    if order_update.pickup_code is not None:
        db_order.pickup_code = order_update.pickup_code

    if order_update.status is not None:
        status_id = get_order_status_id_by_status(db, order_update.status)
        if status_id:
            db_order.status_id = status_id

    if order_update.pickup_point_address is not None:
        pickup_id = get_pickup_point_id_by_address(db, order_update.pickup_point_address)
        if pickup_id:
            db_order.pickup_point_id = pickup_id

    if order_update.items is not None:
        db.query(models.OrderProduct).filter(models.OrderProduct.order_id == order_id).delete()
        for item in order_update.items:
            order_product = models.OrderProduct(
                order_id=order_id,
                article=item.article,
                count=item.count
            )
            db.add(order_product)

    db.commit()
    db.refresh(db_order)
    return db_order

def get_user_by_id(db: Session, user_id: int):
    """Поиск пользователя по ID для проверки существования"""
    return db.query(models.User).filter(models.User.user_id == user_id).first()


def get_users(db: Session):
    """Получение списка всех пользователей."""
    query = db.query(models.User).options(
        joinedload(models.User.role)
    )
    return query.all()
