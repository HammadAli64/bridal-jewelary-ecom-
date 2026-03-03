import random
import string
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload

from app.database import get_db
from app.models import User, Order, OrderItem, Cart, CartItem, Product
from app.schemas import OrderCreate, OrderResponse, OrderItemResponse, OrderListResponse
from app.auth import get_current_user, get_current_admin
from app.models import AdminUser
from app.email_service import send_order_confirmation_customer, send_order_notification_admin

router = APIRouter(prefix="/orders", tags=["orders"])


def order_number() -> str:
    return "BJ" + "".join(random.choices(string.digits, k=8))


@router.post("", response_model=OrderResponse)
async def create_order(
    data: OrderCreate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(Cart).where(Cart.user_id == user.id).options(
            selectinload(Cart.items).selectinload(CartItem.product)
        )
    )
    cart = result.scalar_one_or_none()
    if not cart or not cart.items:
        raise HTTPException(status_code=400, detail="Cart is empty")

    total = 0.0
    order_items_data = []
    for item in cart.items:
        if item.quantity > item.product.stock:
            raise HTTPException(status_code=400, detail=f"Insufficient stock for {item.product.name}")
        total += item.product.price * item.quantity
        order_items_data.append((item.product, item.quantity))

    order_number_val = order_number()
    order = Order(
        user_id=user.id,
        order_number=order_number_val,
        shipping_name=data.shipping_name,
        shipping_email=data.shipping_email,
        shipping_phone=data.shipping_phone,
        shipping_address=data.shipping_address,
        shipping_city=data.shipping_city,
        shipping_postal_code=data.shipping_postal_code,
        notes=data.notes,
        total=total,
    )
    db.add(order)
    await db.flush()

    items_summary_lines = []
    for product, qty in order_items_data:
        oi = OrderItem(
            order_id=order.id,
            product_id=product.id,
            product_name=product.name,
            quantity=qty,
            unit_price=product.price,
        )
        db.add(oi)
        product.stock -= qty
        items_summary_lines.append(f"- {product.name} x{qty} @ ${product.price:.2f}")

    for item in cart.items:
        await db.delete(item)

    await db.flush()
    await send_order_confirmation_customer(data.shipping_email, order_number_val, total)
    await send_order_notification_admin(
        order_number_val,
        total,
        data.shipping_name,
        "\n".join(items_summary_lines),
    )

    await db.refresh(order)
    result = await db.execute(
        select(Order).where(Order.id == order.id).options(selectinload(Order.items))
    )
    order = result.scalar_one()
    return OrderResponse(
        id=order.id,
        order_number=order.order_number,
        status=order.status,
        shipping_name=order.shipping_name,
        shipping_email=order.shipping_email,
        shipping_phone=order.shipping_phone,
        shipping_address=order.shipping_address,
        shipping_city=order.shipping_city,
        shipping_postal_code=order.shipping_postal_code,
        notes=order.notes,
        total=order.total,
        created_at=order.created_at,
        items=[OrderItemResponse(id=i.id, order_id=i.order_id, product_id=i.product_id, product_name=i.product_name, quantity=i.quantity, unit_price=i.unit_price) for i in order.items],
    )


@router.get("", response_model=OrderListResponse)
async def my_orders(
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
    page: int = Query(1, ge=1),
    per_page: int = Query(10, ge=1, le=50),
):
    count_q = select(func.count(Order.id)).where(Order.user_id == user.id)
    total = (await db.execute(count_q)).scalar() or 0
    q = select(Order).where(Order.user_id == user.id).options(selectinload(Order.items)).order_by(Order.created_at.desc()).offset((page - 1) * per_page).limit(per_page)
    result = await db.execute(q)
    orders = result.scalars().all()
    return OrderListResponse(
        orders=[
            OrderResponse(
                id=o.id,
                order_number=o.order_number,
                status=o.status,
                shipping_name=o.shipping_name,
                shipping_email=o.shipping_email,
                shipping_phone=o.shipping_phone,
                shipping_address=o.shipping_address,
                shipping_city=o.shipping_city,
                shipping_postal_code=o.shipping_postal_code,
                notes=o.notes,
                total=o.total,
                created_at=o.created_at,
                items=[OrderItemResponse(id=i.id, order_id=i.order_id, product_id=i.product_id, product_name=i.product_name, quantity=i.quantity, unit_price=i.unit_price) for i in o.items],
            )
            for o in orders
        ],
        total=total,
    )


@router.get("/{order_id}", response_model=OrderResponse)
async def get_order(
    order_id: int,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    result = await db.execute(select(Order).where(Order.id == order_id, Order.user_id == user.id).options(selectinload(Order.items)))
    order = result.scalar_one_or_none()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return OrderResponse(
        id=order.id,
        order_number=order.order_number,
        status=order.status,
        shipping_name=order.shipping_name,
        shipping_email=order.shipping_email,
        shipping_phone=order.shipping_phone,
        shipping_address=order.shipping_address,
        shipping_city=order.shipping_city,
        shipping_postal_code=order.shipping_postal_code,
        notes=order.notes,
        total=order.total,
        created_at=order.created_at,
        items=[OrderItemResponse(id=i.id, order_id=i.order_id, product_id=i.product_id, product_name=i.product_name, quantity=i.quantity, unit_price=i.unit_price) for i in order.items],
    )
