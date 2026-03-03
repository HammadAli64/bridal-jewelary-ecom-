from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from app.database import get_db
from app.models import User, Cart, CartItem, Product, ProductImage, Category
from app.schemas import CartResponse, CartItemResponse, ProductResponse, ProductImageResponse, CategoryResponse
from app.auth import get_current_user

router = APIRouter(prefix="/cart", tags=["cart"])


def product_to_response(p: Product) -> ProductResponse:
    return ProductResponse(
        id=p.id,
        name=p.name,
        slug=p.slug,
        description=p.description,
        price=p.price,
        compare_at_price=p.compare_at_price,
        category_id=p.category_id,
        stock=p.stock,
        is_featured=p.is_featured,
        created_at=p.created_at,
        images=[ProductImageResponse(id=i.id, product_id=i.product_id, url=i.url, alt=i.alt, sort_order=i.sort_order) for i in sorted(p.images, key=lambda x: x.sort_order)],
        category=CategoryResponse.model_validate(p.category) if p.category else None,
    )


async def get_or_create_cart(db: AsyncSession, user_id: int) -> Cart:
    result = await db.execute(select(Cart).where(Cart.user_id == user_id).options(selectinload(Cart.items).selectinload(CartItem.product).selectinload(Product.images).selectinload(Product.category)))
    cart = result.scalar_one_or_none()
    if not cart:
        cart = Cart(user_id=user_id)
        db.add(cart)
        await db.flush()
        await db.refresh(cart)
        result = await db.execute(select(Cart).where(Cart.id == cart.id).options(selectinload(Cart.items).selectinload(CartItem.product).selectinload(Product.images).selectinload(Product.category)))
        cart = result.scalar_one()
    return cart


@router.get("", response_model=CartResponse)
async def get_cart(db: AsyncSession = Depends(get_db), user: User = Depends(get_current_user)):
    cart = await get_or_create_cart(db, user.id)
    items = []
    total_price = 0.0
    for item in cart.items:
        total_price += item.product.price * item.quantity
        items.append(CartItemResponse(id=item.id, product_id=item.product_id, quantity=item.quantity, product=product_to_response(item.product)))
    return CartResponse(id=cart.id, items=items, total_items=sum(i.quantity for i in cart.items), total_price=round(total_price, 2))


@router.post("/add")
async def add_to_cart(
    product_id: int,
    quantity: int = 1,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    cart = await get_or_create_cart(db, user.id)
    product = await db.get(Product, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    if product.stock < quantity:
        raise HTTPException(status_code=400, detail="Insufficient stock")
    for item in cart.items:
        if item.product_id == product_id:
            item.quantity += quantity
            if item.quantity > product.stock:
                raise HTTPException(status_code=400, detail="Insufficient stock")
            return {"ok": True, "message": "Cart updated"}
    cart_item = CartItem(cart_id=cart.id, product_id=product_id, quantity=quantity)
    db.add(cart_item)
    return {"ok": True, "message": "Added to cart"}


@router.put("/items/{item_id}")
async def update_cart_item(
    item_id: int,
    quantity: int,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    cart = await get_or_create_cart(db, user.id)
    for item in cart.items:
        if item.id == item_id:
            if quantity <= 0:
                await db.delete(item)
                return {"ok": True, "message": "Item removed"}
            if item.product.stock < quantity:
                raise HTTPException(status_code=400, detail="Insufficient stock")
            item.quantity = quantity
            return {"ok": True, "message": "Quantity updated"}
    raise HTTPException(status_code=404, detail="Cart item not found")


@router.delete("/items/{item_id}")
async def remove_cart_item(
    item_id: int,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    cart = await get_or_create_cart(db, user.id)
    for item in cart.items:
        if item.id == item_id:
            await db.delete(item)
            return {"ok": True}
    raise HTTPException(status_code=404, detail="Cart item not found")


@router.delete("")
async def clear_cart(db: AsyncSession = Depends(get_db), user: User = Depends(get_current_user)):
    result = await db.execute(select(Cart).where(Cart.user_id == user.id))
    cart = result.scalar_one_or_none()
    if cart:
        for item in cart.items:
            await db.delete(item)
    return {"ok": True}
