"""
Seed script: run with python seed.py (from backend folder).
Requires PostgreSQL (DATABASE_URL). Creates tables and populates sample data.
"""
import asyncio
from urllib.parse import urlparse, urlunparse
from sqlalchemy import select
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from app.config import get_settings
from app.database import Base
from app.models import AdminUser, Category, Product, ProductImage
from app.auth import get_password_hash

settings = get_settings()
db_url = settings.database_url.strip()
if "+asyncpg" not in db_url:
    db_url = db_url.replace("postgresql://", "postgresql+asyncpg://", 1)
parsed = urlparse(db_url)
db_url = urlunparse((parsed.scheme, parsed.netloc, parsed.path or "/", "", "", ""))

engine = create_async_engine(
    db_url,
    echo=False,
    connect_args={"ssl": True},
    pool_pre_ping=True,
    pool_recycle=300,
)
AsyncSessionLocal = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)


async def seed():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with AsyncSessionLocal() as db:
        # Admin
        r = await db.execute(select(AdminUser).limit(1))
        if r.scalar_one_or_none() is None:
            admin = AdminUser(
                username=settings.admin_username,
                hashed_password=get_password_hash(settings.admin_password),
            )
            db.add(admin)
            await db.flush()

        # Categories
        categories_data = [
            ("Necklaces", "necklaces", "Elegant bridal necklaces"),
            ("Earrings", "earrings", "Bridal earrings"),
            ("Bracelets", "bracelets", "Bridal bracelets"),
            ("Rings", "rings", "Bridal rings"),
            ("Hair Accessories", "hair-accessories", "Hair pins and tiaras"),
        ]
        cat_map = {}
        for name, slug, desc in categories_data:
            r = await db.execute(select(Category).where(Category.slug == slug))
            c = r.scalar_one_or_none()
            if c is None:
                c = Category(name=name, slug=slug, description=desc)
                db.add(c)
                await db.flush()
            cat_map[slug] = c.id

        # Products with images (use placeholder images)
        base_url = "https://images.unsplash.com"
        products_data = [
            ("Pearl Drop Earrings", "pearl-drop-earrings", "Luxurious freshwater pearl drop earrings for your special day.", 189.99, 249.99, "earrings", True, [
                f"{base_url}/photo-1535632066927-ab0c94861033?w=800",
                f"{base_url}/photo-1596944922128-8e2a2c248f58?w=800",
            ]),
            ("Crystal Bridal Tiara", "crystal-bridal-tiara", "Stunning crystal tiara for the modern bride.", 299.99, None, "hair-accessories", True, [
                f"{base_url}/photo-1590874103328-eac38a683ce7?w=800",
            ]),
            ("Gold Leaf Necklace", "gold-leaf-necklace", "Delicate gold leaf pendant necklace.", 159.99, 199.99, "necklaces", True, [
                f"{base_url}/photo-1515562141207-7a88fb7ce338?w=800",
                f"{base_url}/photo-1599643478518-a784e5dc4c8f?w=800",
            ]),
            ("Diamond Stud Earrings", "diamond-stud-earrings", "Classic diamond stud earrings.", 349.99, None, "earrings", True, [
                f"{base_url}/photo-1611652022419-a9419f74343a?w=800",
            ]),
            ("Pearl Bracelet", "pearl-bracelet", "Elegant single strand pearl bracelet.", 129.99, 159.99, "bracelets", False, [
                f"{base_url}/photo-1617038260897-8e157e501c5f?w=800",
            ]),
            ("Rose Gold Ring Set", "rose-gold-ring-set", "Bridal ring set in rose gold.", 279.99, None, "rings", True, [
                f"{base_url}/photo-1605101100278-5d0deb92d8e8?w=800",
            ]),
            ("Crystal Hair Pins", "crystal-hair-pins", "Set of 6 crystal-embellished hair pins.", 79.99, 99.99, "hair-accessories", False, [
                f"{base_url}/photo-1522337360788-8b13dee7a37e?w=800",
            ]),
            ("Layered Pearl Necklace", "layered-pearl-necklace", "Multi-strand pearl necklace.", 219.99, None, "necklaces", True, [
                f"{base_url}/photo-1573408301185-9146fe634ad0?w=800",
            ]),
            ("Chandelier Earrings", "chandelier-earrings", "Statement chandelier earrings with crystals.", 199.99, 249.99, "earrings", False, [
                f"{base_url}/photo-1558618666-fcd25c85cd64?w=800",
            ]),
            ("Bridal Bangle Set", "bridal-bangle-set", "Set of 3 delicate gold bangles.", 149.99, None, "bracelets", True, [
                f"{base_url}/photo-1611652022419-a9419f74343a?w=800",
            ]),
            # Extra products
            ("Silver Pearl Choker", "silver-pearl-choker", "Elegant silver-toned pearl choker for a timeless look.", 89.99, 119.99, "necklaces", False, [
                f"{base_url}/photo-1515562141207-7a88fb7ce338?w=800",
            ]),
            ("Sapphire Teardrop Earrings", "sapphire-teardrop-earrings", "Deep blue sapphire teardrop earrings with sterling silver.", 179.99, None, "earrings", True, [
                f"{base_url}/photo-1596944922128-8e2a2c248f58?w=800",
            ]),
            ("Vintage Lace Bracelet", "vintage-lace-bracelet", "Intricate vintage-style lace pattern bracelet in rose gold.", 134.99, 169.99, "bracelets", False, [
                f"{base_url}/photo-1617038260897-8e157e501c5f?w=800",
            ]),
            ("Eternity Band Ring", "eternity-band-ring", "Classic eternity band with cubic zirconia stones.", 199.99, 249.99, "rings", True, [
                f"{base_url}/photo-1605101100278-5d0deb92d8e8?w=800",
            ]),
            ("Bridal Comb with Crystals", "bridal-comb-crystals", "Decorative hair comb adorned with clear crystals.", 69.99, 89.99, "hair-accessories", False, [
                f"{base_url}/photo-1522337360788-8b13dee7a37e?w=800",
            ]),
            ("Double Strand Pearl Necklace", "double-strand-pearl-necklace", "Luxurious double strand freshwater pearl necklace.", 249.99, None, "necklaces", True, [
                f"{base_url}/photo-1573408301185-9146fe634ad0?w=800",
            ]),
            ("Hoop Earrings with Pearls", "hoop-earrings-pearls", "Gold hoop earrings with delicate pearl drops.", 119.99, 149.99, "earrings", False, [
                f"{base_url}/photo-1535632066927-ab0c94861033?w=800",
            ]),
            ("Tennis Bracelet", "tennis-bracelet", "Sparkling tennis bracelet with simulated diamonds.", 289.99, 349.99, "bracelets", True, [
                f"{base_url}/photo-1611652022419-a9419f74343a?w=800",
            ]),
            ("Solitaire Engagement Ring", "solitaire-engagement-ring", "Stunning solitaire setting with brilliant cut stone.", 399.99, 499.99, "rings", True, [
                f"{base_url}/photo-1605101100278-5d0deb92d8e8?w=800",
            ]),
            ("Floral Hair Vine", "floral-hair-vine", "Delicate floral hair vine with leaves and crystals.", 79.99, None, "hair-accessories", True, [
                f"{base_url}/photo-1590874103328-eac38a683ce7?w=800",
            ]),
            ("Emerald Pendant Necklace", "emerald-pendant-necklace", "Stunning emerald green pendant on a delicate chain.", 159.99, 199.99, "necklaces", False, [
                f"{base_url}/photo-1599643478518-a784e5dc4c8f?w=800",
            ]),
            ("Minimalist Stud Earrings", "minimalist-stud-earrings", "Tiny gold stud earrings for everyday elegance.", 49.99, 69.99, "earrings", False, [
                f"{base_url}/photo-1611652022419-a9419f74343a?w=800",
            ]),
            ("Charm Bracelet", "charm-bracelet", "Customizable charm bracelet with heart and star charms.", 94.99, None, "bracelets", False, [
                f"{base_url}/photo-1617038260897-8e157e501c5f?w=800",
            ]),
            ("Stackable Ring Set", "stackable-ring-set", "Set of 3 thin bands perfect for stacking.", 129.99, 159.99, "rings", False, [
                f"{base_url}/photo-1605101100278-5d0deb92d8e8?w=800",
            ]),
            ("Crystal Headband", "crystal-headband", "Elegant crystal-embellished headband for the bride.", 89.99, 109.99, "hair-accessories", True, [
                f"{base_url}/photo-1590874103328-eac38a683ce7?w=800",
            ]),
            ("Rope Chain Necklace", "rope-chain-necklace", "Classic gold rope chain necklace.", 139.99, None, "necklaces", False, [
                f"{base_url}/photo-1515562141207-7a88fb7ce338?w=800",
            ]),
            ("Statement Drop Earrings", "statement-drop-earrings", "Bold statement drop earrings with gold and crystal.", 219.99, 279.99, "earrings", True, [
                f"{base_url}/photo-1558618666-fcd25c85cd64?w=800",
            ]),
            ("Pearl & Gold Cuff", "pearl-gold-cuff", "Wide cuff bracelet with pearl accents and gold plating.", 169.99, None, "bracelets", True, [
                f"{base_url}/photo-1617038260897-8e157e501c5f?w=800",
            ]),
            ("Vintage Style Cocktail Ring", "vintage-cocktail-ring", "Art deco inspired cocktail ring with rhinestones.", 149.99, 189.99, "rings", False, [
                f"{base_url}/photo-1605101100278-5d0deb92d8e8?w=800",
            ]),
            ("Bridal Tiara Headpiece", "bridal-tiara-headpiece", "Regal tiara headpiece with crystals and pearls.", 189.99, None, "hair-accessories", True, [
                f"{base_url}/photo-1590874103328-eac38a683ce7?w=800",
            ]),
        ]

        for name, slug, desc, price, compare, cat_slug, featured, urls in products_data:
            r = await db.execute(select(Product).where(Product.slug == slug))
            if r.scalar_one_or_none() is None:
                p = Product(
                    name=name,
                    slug=slug,
                    description=desc,
                    price=price,
                    compare_at_price=compare,
                    category_id=cat_map.get(cat_slug),
                    stock=50,
                    is_featured=featured,
                )
                db.add(p)
                await db.flush()
                for i, url in enumerate(urls):
                    img = ProductImage(product_id=p.id, url=url, alt=name, sort_order=i)
                    db.add(img)

        await db.commit()
    print("Seed completed.")


if __name__ == "__main__":
    asyncio.run(seed())
