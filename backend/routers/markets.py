from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from database import get_db
from models import Market, MarketStatus
from schemas import MarketCreate, MarketResponse
from auth import get_current_user
from models import User
from typing import List

router = APIRouter()

@router.post("/", response_model=MarketResponse)
async def create_market(
    market: MarketCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    new_market = Market(
        title=market.title,
        description=market.description,
        closes_at=market.closes_at
    )
    db.add(new_market)
    await db.commit()
    await db.refresh(new_market)
    return new_market

@router.get("/", response_model=List[MarketResponse])
async def get_markets(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Market))
    markets = result.scalars().all()
    return markets

@router.get("/{market_id}", response_model=MarketResponse)
async def get_market(market_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Market).where(Market.id == market_id))
    market = result.scalar_one_or_none()
    if not market:
        raise HTTPException(status_code=404, detail="Market not found")
    return market

@router.post("/{market_id}/resolve", response_model=MarketResponse)
async def resolve_market(
    market_id: int,
    outcome: bool,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    result = await db.execute(select(Market).where(Market.id == market_id))
    market = result.scalar_one_or_none()
    if not market:
        raise HTTPException(status_code=404, detail="Market not found")
    if market.status == MarketStatus.resolved:
        raise HTTPException(status_code=400, detail="Market already resolved")

    market.status = MarketStatus.resolved
    market.resolved_outcome = outcome
    await db.commit()
    await db.refresh(market)
    return market