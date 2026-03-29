"""
SQLAlchemy database models for the application.
"""

from sqlalchemy import Column, Integer, String, Float, ForeignKey, Date
from sqlalchemy.orm import relationship
from database import Base


class Role(Base):
    """Represents a user role."""
    __tablename__ = "roles"
    role_id = Column(Integer, primary_key=True, index=True)
    role_name = Column(String, unique=True, index=True)

class Category(Base):
    """Represents a product category."""
    __tablename__ = "categories"
    category_id = Column(Integer, primary_key=True, index=True)
    category_name = Column(String, unique=True, index=True)

class Supplier(Base):
    """Represents a product supplier."""
    __tablename__ = "suppliers"
    supplier_id = Column(Integer, primary_key=True, index=True)
    supplier_name = Column(String, unique=True, index=True)

class Manufactory(Base):
    """Represents a product manufacturer."""
    __tablename__ = "manufactories"
    manufacture_id = Column(Integer, primary_key=True, index=True)
    manufacture_name = Column(String, unique=True, index=True)

class Unit(Base):
    """Represents a unit of measurement."""
    __tablename__ = "units"
    unit_id = Column(Integer, primary_key=True, index=True)
    unit_name = Column(String, unique=True, index=True)

class ProductName(Base):
    """Represents a product name."""
    __tablename__ = "product_names"
    product_name_id = Column(Integer, primary_key=True, index=True)
    product_name = Column(String, unique=True, index=True)

class PickUpPoint(Base):
    """Represents a pick-up point for orders."""
    __tablename__ = "pickup_points"
    pickup_point_id = Column(Integer, primary_key=True, index=True)
    address = Column(String)

class OrderStatus(Base):
    """Represents an order status."""
    __tablename__ = "order_statuses"
    order_status_id = Column(Integer, primary_key=True, index=True)
    status = Column(String, unique=True, index=True)

class User(Base):
    """Represents a user of the system."""
    __tablename__ = "users"
    user_id = Column(Integer, primary_key=True, index=True)
    first_name = Column(String)
    second_name = Column(String)
    third_name = Column(String, nullable=True)
    login = Column(String, unique=True, index=True)
    password = Column(String)
    role_id = Column(Integer, ForeignKey("roles.role_id"))

    role = relationship("Role")

class Product(Base):
    """Represents a product available for order."""
    __tablename__ = "products"
    article = Column(String, primary_key=True, index=True)
    product_name_id = Column(Integer, ForeignKey("product_names.product_name_id"))
    unit_id = Column(Integer, ForeignKey("units.unit_id"))
    price = Column(Float)
    supplier_id = Column(Integer, ForeignKey("suppliers.supplier_id"))
    manufacturer_id = Column(Integer, ForeignKey("manufactories.manufacture_id"))
    category_id = Column(Integer, ForeignKey("categories.category_id"))
    sale = Column(Integer, default=0)
    count = Column(Integer, default=0)
    description = Column(String, nullable=True)
    photo = Column(String, nullable=True)

    name_rel = relationship("ProductName")
    unit_rel = relationship("Unit")
    supplier_rel = relationship("Supplier")
    manufacturer_rel = relationship("Manufactory")
    category_rel = relationship("Category")

class Order(Base):
    """Represents a customer order."""
    __tablename__ = "orders"
    order_id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.user_id"), nullable=True)
    order_date = Column(Date)
    delivery_date = Column(Date)
    pickup_point_id = Column(Integer, ForeignKey("pickup_points.pickup_point_id"))
    status_id = Column(Integer, ForeignKey("order_statuses.order_status_id"))
    pickup_code = Column(Integer)

    user = relationship("User")
    pickup_point = relationship("PickUpPoint")
    status = relationship("OrderStatus")
    items = relationship("OrderProduct", back_populates="order", cascade="all, delete-orphan")

class OrderProduct(Base):
    """Represents a product item within an order."""
    __tablename__ = "order_products"
    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.order_id"))
    article = Column(String, ForeignKey("products.article"))
    count = Column(Integer)

    order = relationship("Order", back_populates="items")
    product = relationship("Product")
