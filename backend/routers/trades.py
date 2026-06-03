from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from database import get_db
from models import Market, MarketStatus, Trade, User
from schemas import TradeCreate, TradeResponse
from auth import get_current_user
from typing import List

router = APIRouter()

@router.post("/", response_model=TradeResponse)
async def create_trade(
    request: Request,
    trade: TradeCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    result = await db.execute(select(Market).where(Market.id == trade.market_id))
    market = result.scalar_one_or_none()

    if not market:
        raise HTTPException(status_code=404, detail="Market not found")
    if market.status != MarketStatus.open:
        raise HTTPException(status_code=400, detail="Market is not open for trading")
    if trade.position not in ["yes", "no"]:
        raise HTTPException(status_code=400, detail="Position must be 'yes' or 'no'")
    if current_user.balance < trade.amount:
        raise HTTPException(status_code=400, detail="Insufficient balance")

    price = market.yes_price if trade.position == "yes" else market.no_price
    contracts = trade.amount / price

    current_user.balance -= trade.amount

    if trade.position == "yes":
        market.yes_price = min(0.99, market.yes_price + (trade.amount * 0.001))
        market.no_price = max(0.01, 1 - market.yes_price)
    else:
        market.no_price = min(0.99, market.no_price + (trade.amount * 0.001))
        market.yes_price = max(0.01, 1 - market.no_price)

    new_trade = Trade(
        user_id=current_user.id,
        market_id=trade.market_id,
        position=trade.position,
        amount=trade.amount,
        contracts=contracts,
        price_at_trade=price
    )

    db.add(new_trade)
    await db.commit()

    # Broadcast new prices to all connected clients
    manager = request.app.state.manager
    print(f"Broadcasting price update for market {market.id}, yes={market.yes_price}, no={market.no_price}")
    await manager.broadcast({
        "type": "price_update",
        "market_id": market.id,
        "yes_price": market.yes_price,
        "no_price": market.no_price
    })

    result = await db.execute(select(Trade).where(Trade.id == new_trade.id))
    saved_trade = result.scalar_one_or_none()
    return saved_trade

@router.get("/my", response_model=List[TradeResponse])
async def get_my_trades(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    result = await db.execute(select(Trade).where(Trade.user_id == current_user.id))
    trades = result.scalars().all()
    return trades

@router.get("/market/{market_id}", response_model=List[TradeResponse])
async def get_market_trades(
    market_id: int,
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(Trade).where(Trade.market_id == market_id))
    trades = result.scalars().all()
    return trades