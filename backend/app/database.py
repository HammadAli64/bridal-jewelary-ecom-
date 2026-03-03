from urllib.parse import urlparse, urlunparse
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import DeclarativeBase
from app.config import get_settings

settings = get_settings()
# PostgreSQL only: normalize URL for asyncpg and cloud DB (Neon, etc.)
_db_url = settings.database_url.strip()
if not _db_url.startswith("postgresql"):
    raise ValueError(
        "DATABASE_URL must be a PostgreSQL URL (e.g. postgresql://user:pass@host/dbname). "
        "SQLite is not supported."
    )
if "+asyncpg" not in _db_url:
    _db_url = _db_url.replace("postgresql://", "postgresql+asyncpg://", 1)
# Strip query params (e.g. ?sslmode=require) so asyncpg doesn't get unsupported kwargs
parsed = urlparse(_db_url)
_db_url = urlunparse((parsed.scheme, parsed.netloc, parsed.path or "/", "", "", ""))
_connect_args = {"ssl": True}

engine = create_async_engine(
    _db_url,
    echo=False,
    connect_args=_connect_args,
    pool_pre_ping=True,
    pool_recycle=300,
)

AsyncSessionLocal = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autocommit=False,
    autoflush=False,
)


class Base(DeclarativeBase):
    pass


async def get_db():
    async with AsyncSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()


async def init_db():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
