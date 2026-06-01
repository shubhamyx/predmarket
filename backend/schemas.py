from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional
from models import MarketStatus

# ---- User Schemas ----

class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: int
    username: str
    email: str
    balance: float
    created_at: datetime

    class Config:
        from_attributes = True

# ---- Token Schemas ----

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None

# ---- Market Schemas ----

class MarketCreate(BaseModel):
    title: str
    description: Optional[str] = None
    closes_at: datetime

class MarketResponse(BaseModel):
    id: int
    title: str
    description: Optional[str]
    status: MarketStatus
    yes_price: float
    no_price: float
    created_at: datetime
    closes_at: datetime
    resolved_outcome: Optional[bool]

    class Config:
        from_attributes = True

# ---- Trade Schemas ----

class TradeCreate(BaseModel):
    market_id: int
    position: str   # "yes" or "no"
    amount: float   # dollars to spend

class TradeResponse(BaseModel):
    id: int
    user_id: int
    market_id: int
    position: str
    amount: float
    contracts: float
    price_at_trade: float
    created_at: datetime

    class Config:
        from_attributes = True