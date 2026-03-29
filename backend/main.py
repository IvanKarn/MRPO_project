"""
Main application module.
"""

import io
import os
import uuid
from typing import List, Optional

from PIL import Image
from fastapi import Depends, FastAPI, File, Form, HTTPException, UploadFile, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session

import crud
import database
import models
import schemas

models.Base.metadata.create_all(bind=database.engine)

os.makedirs("static/images", exist_ok=True)

app = FastAPI(title="Информационная система ООО Обувь")

app.mount("/static", StaticFiles(directory="static"), name="static")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:8000",
        "http://127.0.0.1:8000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/auth/login", response_model=schemas.UserResponse)
def login(user_credentials: schemas.UserLogin, db: Session = Depends(database.get_db)):
    """Авторизация пользователя."""
    user_login = user_credentials.login
    db_user = crud.get_user_by_login(db, login=user_login)
    if db_user is None:
        error_msg = "Неверный логин или пароль"
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=error_msg)

    password_matches = db_user.password == user_credentials.password
    if not password_matches:
        error_msg = "Неверный логин или пароль"
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=error_msg)

    role_data = db_user.role
    response_data = schemas.UserResponse(
        user_id=db_user.user_id,
        first_name=db_user.first_name,
        second_name=db_user.second_name,
        third_name=db_user.third_name,
        role=schemas.RoleSchema(
            role_id=role_data.role_id,
            role_name=role_data.role_name
        )
    )

    return response_data

@app.get("/api/suppliers", response_model=List[schemas.SupplierSchema])
def read_suppliers(db: Session = Depends(database.get_db)):
    """Получение списка поставщиков."""
    suppliers = crud.get_suppliers(db)
    return suppliers

@app.get("/api/categories", response_model=List[schemas.CategorySchema])
def read_categories(db: Session = Depends(database.get_db)):
    """Получение списка категорий."""
    categories = crud.get_categories(db)
    return categories

@app.get("/api/manufactories", response_model=List[schemas.ManufactorySchema])
def read_manufactories(db: Session = Depends(database.get_db)):
    """Получение списка производителей."""
    manufactories = crud.get_manufactories(db)
    return manufactories

@app.get("/api/units", response_model=List[schemas.UnitSchema])
def read_units(db: Session = Depends(database.get_db)):
    """Получение списка единиц измерения."""
    units = crud.get_units(db)
    return units

@app.get("/api/product_names", response_model=List[schemas.ProductNameSchema])
def read_product_names(db: Session = Depends(database.get_db)):
    """Получение списка наименований товаров."""
    product_names = crud.get_product_names(db)
    return product_names

@app.get("/api/pickup_points", response_model=List[schemas.PickUpPointSchema])
def read_pickup_points(db: Session = Depends(database.get_db)):
    """Получение списка пунктов выдачи."""
    pickup_points = crud.get_pickup_points(db)
    return pickup_points

@app.get("/api/order_statuses", response_model=List[schemas.OrderStatusSchema])
def read_order_statuses(db: Session = Depends(database.get_db)):
    """Получение списка статусов заказов."""
    order_statuses = crud.get_order_statuses(db)
    return order_statuses

@app.get("/products", response_model=List[schemas.ProductResponse])
def read_products(
    search: Optional[str] = None,
    sort_by_stock: Optional[str] = None,
    supplier_id: Optional[int] = None,
    db: Session = Depends(database.get_db)
):
    """Получение списка товаров."""
    products = crud.get_products(
        db, search=search, sort_by_stock=sort_by_stock, supplier_id=supplier_id
    )
    return [format_product_response(p) for p in products]


@app.post("/products", response_model=schemas.ProductResponse)
def create_product(product: schemas.ProductCreate, db: Session = Depends(database.get_db)):
    """Добавление нового товара."""
    existing_product = crud.get_product_by_article(db, article=product.article)
    if existing_product:
        error_msg = "Товар с таким артикулом уже существует"
        raise HTTPException(status_code=400, detail=error_msg)
    if product.photo:
        product.photo = os.path.basename(product.photo)

    new_product = crud.create_product(db, product=product)

    return format_product_response(new_product)


def format_product_response(product: models.Product) -> dict:
    """Форматирование ответа с данными товара."""
    photo_filename = product.photo
    full_photo_path = f"/static/images/{photo_filename}" if photo_filename else None

    return {
        "article": product.article,
        "product_name": product.name_rel.product_name if product.name_rel else "Н/Д",
        "unit": product.unit_rel.unit_name if product.unit_rel else "Н/Д",
        "price": product.price,
        "supplier": product.supplier_rel.supplier_name if product.supplier_rel else "Н/Д",
        "manufacturer": product.manufacturer_rel.manufacture_name if product.manufacturer_rel else "Н/Д",
        "category": product.category_rel.category_name if product.category_rel else "Н/Д",
        "sale": product.sale,
        "count": product.count,
        "description": product.description,
        "photo": full_photo_path
    }

@app.get("/products/{article}", response_model=schemas.ProductResponse)
def read_product(article: str, db: Session = Depends(database.get_db)):
    """Получение одного товара по артикулу."""
    product = crud.get_product_by_article(db, article)
    if not product:
        raise HTTPException(status_code=404, detail="Товар не найден")
    return format_product_response(product)


@app.delete("/products/{article}")
def delete_product(article: str, db: Session = Depends(database.get_db)):
    """
    Удаление товара.
    В crud.py встроена проверка на наличие товара в заказах.
    """
    result = crud.delete_product(db, article=article)
    has_error = result.get("error")
    if has_error:
        error_msg = result["error"]
        raise HTTPException(status_code=400, detail=error_msg)

    return {"message": "Товар успешно удален"}

@app.post("/upload-image")
def upload_image(file: UploadFile = File(...), old_file_path: Optional[str] = Form(None)):
    """Загрузка нового изображения и опциональное удаление старого."""
    if old_file_path:
        old_filename = os.path.basename(old_file_path)
        old_filepath = os.path.join("static", "images", old_filename)
        if os.path.exists(old_filepath):
            os.remove(old_filepath)

    file_bytes = file.file.read()
    img = Image.open(io.BytesIO(file_bytes))

    img.thumbnail((300, 200))

    file_extension = os.path.splitext(file.filename)[1]
    unique_filename = f"{uuid.uuid4()}{file_extension}"

    save_path = f"static/images/{unique_filename}"
    img.save(save_path)

    public_path = f"/static/images/{unique_filename}"
    return {"file_path": public_path}

def format_order_response(order: models.Order) -> dict:
    """Форматирование ответа с данными заказа."""
    user_full_name = None
    if order.user:
        name_parts = [order.user.second_name, order.user.first_name, order.user.third_name]
        user_full_name = " ".join([part for part in name_parts if part])
    return {
        "order_id": order.order_id,
        "user_id": order.user_id,
        "user_full_name": user_full_name,
        "order_date": order.order_date,
        "delivery_date": order.delivery_date,
        "pickup_point_address": order.pickup_point.address if order.pickup_point else "Н/Д",
        "status": order.status.status if order.status else "Н/Д",
        "pickup_code": order.pickup_code,
        "items": [{"article": item.article, "count": item.count} for item in order.items]
    }


@app.get("/orders", response_model=List[schemas.OrderResponse])
def read_orders(db: Session = Depends(database.get_db)):
    """Просмотр всех заказов."""
    orders = crud.get_orders(db)
    return [format_order_response(order) for order in orders]

@app.get("/orders/{order_id}", response_model=schemas.OrderResponse)
def read_order(order_id: int, db: Session = Depends(database.get_db)):
    """Получение одного заказа по ID."""
    order = crud.get_order_by_id(db, order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Заказ не найден")
    return format_order_response(order)

@app.post("/orders", response_model=schemas.OrderResponse)
def create_order(order: schemas.OrderCreate, db: Session = Depends(database.get_db)):
    """Создание нового заказа."""
    new_order = crud.create_order(db, order)
    return format_order_response(new_order)

@app.put("/orders/{order_id}", response_model=schemas.OrderResponse)
def update_order(order_id: int, order: schemas.OrderUpdate, db: Session = Depends(database.get_db)):
    """Обновление существующего заказа."""
    updated_order = crud.update_order(db, order_id, order)
    if not updated_order:
        raise HTTPException(status_code=404, detail="Заказ не найден")
    return format_order_response(updated_order)


@app.delete("/orders/{order_id}")
def delete_order(order_id: int, db: Session = Depends(database.get_db)):
    """Удаление заказа."""
    success = crud.delete_order(db, order_id=order_id)
    if not success:
        raise HTTPException(status_code=404, detail="Заказ не найден")
    return {"message": "Заказ удален"}

@app.get("/users", response_model=List[schemas.UserResponse])
def read_users(db: Session = Depends(database.get_db)):
    """Получение списка всех пользователей."""
    users = crud.get_users(db)
    return users

@app.put("/products/{article}", response_model=schemas.ProductResponse)
def update_product(
    article: str, product: schemas.ProductUpdate, db: Session = Depends(database.get_db)):
    """Редактирование товара."""
    if product.photo:
        product.photo = os.path.basename(product.photo)

    updated_product = crud.update_product(db, article=article, product_update=product)
    if not updated_product:
        raise HTTPException(status_code=404, detail="Товар не найден")

    return format_product_response(updated_product)
