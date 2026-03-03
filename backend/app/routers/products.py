from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, or_
from sqlalchemy.orm import selectinload

from app.database import get_db
from app.models import Product, ProductImage, Category
from app.schemas import (
    ProductCreate,
    ProductUpdate,
    ProductResponse,
    ProductListResponse,
    ProductImageResponse,
    CategoryResponse,
)
from app.auth import get_current_user, get_current_admin
from app.models import User

router = APIRouter(prefix="/products", tags=["products"])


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


@router.get("", response_model=ProductListResponse)
async def list_products(
    db: AsyncSession = Depends(get_db),
    page: int = Query(1, ge=1),
    per_page: int = Query(12, ge=1, le=50),
    category_id: int | None = None,
    min_price: float | None = None,
    max_price: float | None = None,
    search: str | None = None,
    sort: str = Query("newest", regex="^(newest|price_asc|price_desc)$"),
    featured_only: bool = False,
):
    q = select(Product).options(selectinload(Product.images), selectinload(Product.category))
    count_q = select(func.count(Product.id))

    if category_id is not None:
        q = q.where(Product.category_id == category_id)
        count_q = count_q.where(Product.category_id == category_id)
    if min_price is not None:
        q = q.where(Product.price >= min_price)
        count_q = count_q.where(Product.price >= min_price)
    if max_price is not None:
        q = q.where(Product.price <= max_price)
        count_q = count_q.where(Product.price <= max_price)
    if search:
        q = q.where(or_(Product.name.ilike(f"%{search}%"), Product.description.ilike(f"%{search}%")))
        count_q = count_q.where(or_(Product.name.ilike(f"%{search}%"), Product.description.ilike(f"%{search}%")))
    if featured_only:
        q = q.where(Product.is_featured == True)
        count_q = count_q.where(Product.is_featured == True)

    if sort == "price_asc":
        q = q.order_by(Product.price.asc())
    elif sort == "price_desc":
        q = q.order_by(Product.price.desc())
    else:
        q = q.order_by(Product.created_at.desc())

    total = (await db.execute(count_q)).scalar() or 0
    q = q.offset((page - 1) * per_page).limit(per_page)
    result = await db.execute(q)
    products = result.scalars().all()
    return ProductListResponse(
        products=[product_to_response(p) for p in products],
        total=total,
        page=page,
        per_page=per_page,
    )


@router.get("/featured", response_model=list[ProductResponse])
async def featured_products(db: AsyncSession = Depends(get_db)):
    q = select(Product).where(Product.is_featured == True).options(selectinload(Product.images), selectinload(Product.category)).order_by(Product.created_at.desc()).limit(8)
    result = await db.execute(q)
    products = result.scalars().all()
    return [product_to_response(p) for p in products]


@router.get("/categories", response_model=list[CategoryResponse])
async def list_categories(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Category).order_by(Category.name))
    return [CategoryResponse.model_validate(c) for c in result.scalars().all()]


@router.get("/{product_id}", response_model=ProductResponse)
async def get_product(product_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Product).where(Product.id == product_id).options(selectinload(Product.images), selectinload(Product.category))
    )
    product = result.scalar_one_or_none()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product_to_response(product)


@router.get("/slug/{slug}", response_model=ProductResponse)
async def get_product_by_slug(slug: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Product).where(Product.slug == slug).options(selectinload(Product.images), selectinload(Product.category))
    )
    product = result.scalar_one_or_none()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product_to_response(product)


@router.post("", response_model=ProductResponse)
async def create_product(
    data: ProductCreate,
    db: AsyncSession = Depends(get_db),
    admin: object = Depends(get_current_admin),
):
    result = await db.execute(select(Product).where(Product.slug == data.slug))
    if result.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Slug already exists")
    product = Product(
        name=data.name,
        slug=data.slug,
        description=data.description,
        price=data.price,
        compare_at_price=data.compare_at_price,
        category_id=data.category_id,
        stock=data.stock,
        is_featured=data.is_featured,
    )
    db.add(product)
    await db.flush()
    for img in data.images or []:
        pi = ProductImage(product_id=product.id, url=img.url, alt=img.alt, sort_order=img.sort_order)
        db.add(pi)
    await db.refresh(product)
    product = await db.get(Product, product.id, options=[selectinload(Product.images), selectinload(Product.category)])
    return product_to_response(product)


@router.put("/{product_id}", response_model=ProductResponse)
async def update_product(
    product_id: int,
    data: ProductUpdate,
    db: AsyncSession = Depends(get_db),
    admin: object = Depends(get_current_admin),
):
    product = await db.get(Product, product_id, options=[selectinload(Product.images), selectinload(Product.category)])
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    if data.name is not None:
        product.name = data.name
    if data.slug is not None:
        product.slug = data.slug
    if data.description is not None:
        product.description = data.description
    if data.price is not None:
        product.price = data.price
    if data.compare_at_price is not None:
        product.compare_at_price = data.compare_at_price
    if data.category_id is not None:
        product.category_id = data.category_id
    if data.stock is not None:
        product.stock = data.stock
    if data.is_featured is not None:
        product.is_featured = data.is_featured
    if data.images is not None:
        for old in product.images:
            await db.delete(old)
        for img in data.images:
            pi = ProductImage(product_id=product.id, url=img.url, alt=img.alt, sort_order=img.sort_order)
            db.add(pi)
    await db.flush()
    await db.refresh(product)
    product = await db.get(Product, product_id, options=[selectinload(Product.images), selectinload(Product.category)])
    return product_to_response(product)


@router.delete("/{product_id}")
async def delete_product(
    product_id: int,
    db: AsyncSession = Depends(get_db),
    admin: object = Depends(get_current_admin),
):
    product = await db.get(Product, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    await db.delete(product)
    return {"ok": True}
