"""Pydantic schemas for the API."""

from datetime import date
from typing import List, Optional

from pydantic import BaseModel, ConfigDict, Field


class CategorySchema(BaseModel):
    """Schema for a category."""
    category_id: int
    category_name: str
    model_config = ConfigDict(from_attributes=True)

class SupplierSchema(BaseModel):
    """Schema for a supplier."""
    supplier_id: int
    supplier_name: str
    model_config = ConfigDict(from_attributes=True)

class ManufactorySchema(BaseModel):
    """Schema for a manufactory."""
    manufacture_id: int
    manufacture_name: str
    model_config = ConfigDict(from_attributes=True)

class UnitSchema(BaseModel):
    """Schema for a unit of measurement."""
    unit_id: int
    unit_name: str
    model_config = ConfigDict(from_attributes=True)

class ProductNameSchema(BaseModel):
    """Schema for a product name."""
    product_name_id: int
    product_name: str
    model_config = ConfigDict(from_attributes=True)

class PickUpPointSchema(BaseModel):
    """Schema for a pickup point."""
    pickup_point_id: int
    address: str
    model_config = ConfigDict(from_attributes=True)

class OrderStatusSchema(BaseModel):
    """Schema for an order status."""
    order_status_id: int
    status: str
    model_config = ConfigDict(from_attributes=True)

class RoleSchema(BaseModel):
    """Schema for a user role."""
    role_id: int
    role_name: str
    model_config = ConfigDict(from_attributes=True)

class UserLogin(BaseModel):
    """Schema for user login."""
    login: str
    password: str

class UserResponse(BaseModel):
    """Schema for user response data."""
    user_id: int
    first_name: str
    second_name: str
    third_name: Optional[str] = None
    role: RoleSchema
    model_config = ConfigDict(from_attributes=True)

class ProductBase(BaseModel):
    """Base schema for a product."""
    product_name: str
    unit: str
    price: float = Field(..., ge=0, description="Цена не может быть отрицательной")
    supplier: str
    manufacturer: str
    category: str
    sale: int = Field(0, ge=0, le=100)
    count: int = Field(0, ge=0, description="Количество не может быть отрицательным")
    description: Optional[str] = None
    photo: Optional[str] = None

class ProductCreate(ProductBase):
    """Schema for creating a new product."""
    article: str

class ProductUpdate(ProductBase):
    """Schema for updating an existing product."""

class ProductResponse(BaseModel):
    """Schema for product response data."""
    article: str
    product_name: str
    unit: str
    price: float
    supplier: str
    manufacturer: str
    category: str
    sale: int
    count: int
    description: Optional[str]
    photo: Optional[str]
    model_config = ConfigDict(from_attributes=True)

class OrderItemSchema(BaseModel):
    """Schema for an item within an order."""
    article: str
    count: int = Field(..., gt=0)
    model_config = ConfigDict(from_attributes=True)

class OrderCreate(BaseModel):
    """Schema for creating a new order."""
    user_id: Optional[int] = None
    order_date: date
    delivery_date: date
    pickup_point_address: str
    status: str
    pickup_code: int
    items: List[OrderItemSchema]

class OrderUpdate(BaseModel):
    """Schema for updating an existing order."""
    user_id: Optional[int] = None
    order_date: Optional[date] = None
    delivery_date: Optional[date] = None
    pickup_point_address: Optional[str] = None
    status: Optional[str] = None
    pickup_code: Optional[int] = None
    items: Optional[List[OrderItemSchema]] = None
    model_config = ConfigDict(from_attributes=True)

class OrderResponse(BaseModel):
    """Schema for order response data."""
    order_id: int
    user_id: Optional[int] = None
    user_full_name: Optional[str] = None
    order_date: date
    delivery_date: date
    pickup_point_address: str
    status: str
    pickup_code: int
    items: List[OrderItemSchema]
    model_config = ConfigDict(from_attributes=True)
