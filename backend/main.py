from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base
from routers import users, markets, trades

app = FastAPI(title="Prediction Market API")

# Allow React frontend to talk to this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # Vite default port
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create all tables on startup
@app.on_event("startup")
async def startup():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

@app.get("/")
async def root():
    return {"message": "Prediction Market API is running"}

# Register routers
app.include_router(users.router, prefix="/users", tags=["users"])
app.include_router(markets.router, prefix="/markets", tags=["markets"])
app.include_router(trades.router, prefix="/trades", tags=["trades"])