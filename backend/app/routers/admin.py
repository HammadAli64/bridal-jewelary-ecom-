from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload

from app.database import get_db
from app.models import AdminUser, User, Order, Product, Category
from app.schemas import AdminLoginRequest, AdminToken, OrderResponse, OrderItemResponse
from app.auth import get_password_hash, verify_password, create_admin_token, get_current_admin
from app.config import get_settings

router = APIRouter(prefix="/admin", tags=["admin"])
settings = get_settings()


@router.post("/login", response_model=AdminToken)
async def admin_login(data: AdminLoginRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(AdminUser).where(AdminUser.username == data.username))
    admin = result.scalar_one_or_none()
    if admin:
        if not verify_password(data.password, admin.hashed_password):
            raise HTTPException(status_code=401, detail="Invalid admin credentials")
    else:
        if data.username != settings.admin_username or not verify_password(data.password, get_password_hash(settings.admin_password)):
            raise HTTPException(status_code=401, detail="Invalid admin credentials")
        admin = AdminUser(username=settings.admin_username, hashed_password=get_password_hash(settings.admin_password))
        db.add(admin)
        await db.flush()
    await db.commit()  # commit before returning so next request (e.g. /admin/stats) finds the admin
    token = create_admin_token(data={"sub": admin.id})
    return AdminToken(access_token=token)


@router.get("/stats")
async def dashboard_stats(
    db: AsyncSession = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
):
    orders_count = (await db.execute(select(func.count(Order.id)))).scalar() or 0
    products_count = (await db.execute(select(func.count(Product.id)))).scalar() or 0
    users_count = (await db.execute(select(func.count(User.id)))).scalar() or 0
    total_revenue = (await db.execute(select(func.coalesce(func.sum(Order.total), 0)))).scalar() or 0
    # Orders by status for chart
    by_status = await db.execute(
        select(Order.status, func.count(Order.id)).group_by(Order.status)
    )
    orders_by_status = [{"status": row[0], "count": row[1]} for row in by_status.all()]
    return {
        "orders_count": orders_count,
        "products_count": products_count,
        "users_count": users_count,
        "total_revenue": round(float(total_revenue), 2),
        "orders_by_status": orders_by_status,
    }


@router.get("/orders", response_model=list[OrderResponse])
async def admin_list_orders(
    db: AsyncSession = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
):
    q = select(Order).options(selectinload(Order.items)).order_by(Order.created_at.desc()).offset((page - 1) * per_page).limit(per_page)
    result = await db.execute(q)
    orders = result.scalars().all()
    return [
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
    ]


@router.get("/orders/{order_id}", response_model=OrderResponse)
async def admin_get_order(
    order_id: int,
    db: AsyncSession = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
):
    result = await db.execute(select(Order).where(Order.id == order_id).options(selectinload(Order.items)))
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


@router.patch("/orders/{order_id}/status")
async def admin_update_order_status(
    order_id: int,
    status: str,
    db: AsyncSession = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
):
    order = await db.get(Order, order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    order.status = status
    return {"ok": True, "status": status}


@router.get("/users", response_model=list)
async def admin_list_users(
    db: AsyncSession = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
):
    result = await db.execute(select(User).order_by(User.created_at.desc()))
    users = result.scalars().all()
    return [{"id": u.id, "email": u.email, "full_name": u.full_name, "created_at": u.created_at} for u in users]
