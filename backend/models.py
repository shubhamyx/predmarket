from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base
import enum

class MarketStatus(enum.Enum):
    open = "open"
    closed = "closed"
    resolved = "resolved"

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, nullable=False)
    email = Column(String, unique=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    balance = Column(Float, default=1000.0)  # every user starts with $1000
    created_at = Column(DateTime, server_default=func.now())

    trades = relationship("Trade", back_populates="user")

class Market(Base):
    __tablename__ = "markets"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(String)
    status = Column(Enum(MarketStatus), default=MarketStatus.open)
    yes_price = Column(Float, default=0.5)   # price of YES contract (0 to 1)
    no_price = Column(Float, default=0.5)    # price of NO contract (0 to 1)
    created_at = Column(DateTime, server_default=func.now())
    closes_at = Column(DateTime, nullable=False)
    resolved_outcome = Column(Boolean, nullable=True)  # True=YES, False=NO

    trades = relationship("Trade", back_populates="market")

class Trade(Base):
    __tablename__ = "trades"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    market_id = Column(Integer, ForeignKey("markets.id"), nullable=False)
    position = Column(String, nullable=False)   # "yes" or "no"
    amount = Column(Float, nullable=False)       # amount in dollars spent
    contracts = Column(Float, nullable=False)    # number of contracts bought
    price_at_trade = Column(Float, nullable=False)  # price when trade was made
    created_at = Column(DateTime, server_default=func.now())

    user = relationship("User", back_populates="trades")
    market = relationship("Market", back_populates="trades")