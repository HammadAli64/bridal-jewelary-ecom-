from datetime import datetime, timedelta
from jose import JWTError, jwt
from passlib.context import CryptContext
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials, APIKeyHeader
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.config import get_settings
from app.database import get_db
from app.models import User, AdminUser

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
settings = get_settings()
security = HTTPBearer(auto_error=False)
# Fallback header in case Authorization is stripped (e.g. some CORS/proxy)
x_auth_header = APIKeyHeader(name="X-Auth-Token", auto_error=False)


def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)


def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)


def create_access_token(data: dict, expires_delta: timedelta | None = None) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta or timedelta(minutes=settings.access_token_expire_minutes))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, settings.secret_key, algorithm=settings.algorithm)


def _get_token_from_request(
    credentials: HTTPAuthorizationCredentials | None = Depends(security),
    x_token: str | None = Depends(x_auth_header),
) -> str:
    """Get JWT from Authorization Bearer or X-Auth-Token header."""
    if credentials and credentials.credentials:
        return credentials.credentials.strip()
    if x_token and x_token.strip():
        return x_token.strip()
    raise HTTPException(status_code=401, detail="Not authenticated")


async def get_current_user(
    token: str = Depends(_get_token_from_request),
    db: AsyncSession = Depends(get_db),
) -> User:
    try:
        payload = jwt.decode(token, settings.secret_key, algorithms=[settings.algorithm])
        sub = payload.get("sub")
        if sub is None:
            raise HTTPException(status_code=401, detail="Invalid token")
        user_id = int(sub)  # accept int or string from JWT
    except JWTError as e:
        raise HTTPException(status_code=401, detail=f"Invalid or expired token: {str(e)}")
    except (ValueError, TypeError):
        raise HTTPException(status_code=401, detail="Invalid token payload")

    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    if not user.is_active:
        raise HTTPException(status_code=401, detail="User inactive")
    return user


def _get_token_optional(
    credentials: HTTPAuthorizationCredentials | None = Depends(security),
    x_token: str | None = Depends(x_auth_header),
) -> str | None:
    if credentials and credentials.credentials:
        return credentials.credentials.strip()
    if x_token and x_token.strip():
        return x_token.strip()
    return None


async def get_current_user_optional(
    token: str | None = Depends(_get_token_optional),
    db: AsyncSession = Depends(get_db),
) -> User | None:
    if not token:
        return None
    try:
        payload = jwt.decode(token, settings.secret_key, algorithms=[settings.algorithm])
        sub = payload.get("sub")
        if sub is None:
            return None
        user_id = int(sub)
    except JWTError:
        return None
    except (ValueError, TypeError):
        return None
    result = await db.execute(select(User).where(User.id == user_id))
    return result.scalar_one_or_none()


def create_admin_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(hours=24)
    to_encode.update({"exp": expire, "admin": True})
    return jwt.encode(to_encode, settings.secret_key, algorithm=settings.algorithm)


async def get_current_admin(
    credentials: HTTPAuthorizationCredentials | None = Depends(security),
    db: AsyncSession = Depends(get_db),
) -> AdminUser:
    if not credentials:
        raise HTTPException(status_code=401, detail="Admin authentication required")
    try:
        payload = jwt.decode(credentials.credentials, settings.secret_key, algorithms=[settings.algorithm])
        if not payload.get("admin"):
            raise HTTPException(status_code=401, detail="Invalid admin token")
        sub = payload.get("sub")
        if sub is None:
            raise HTTPException(status_code=401, detail="Invalid token")
        admin_id = int(sub)
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid or expired admin token")
    except (ValueError, TypeError):
        raise HTTPException(status_code=401, detail="Invalid admin token payload")

    result = await db.execute(select(AdminUser).where(AdminUser.id == admin_id))
    admin = result.scalar_one_or_none()
    if not admin:
        raise HTTPException(status_code=401, detail="Admin not found")
    return admin
