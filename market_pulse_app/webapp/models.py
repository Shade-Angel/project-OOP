from sqlalchemy import(
    BigInteger, Column, Date, Float, ForeignKey, Integer, String, UniqueConstraint
)
from sqlalchemy.orm import relationship
from webapp.database import Base

class Asset(Base):
    __tablename__ = "assets"

    id = Column(Integer, primary_key=True)
    ticker = Column(String(16), unique=True, nullable=False)
    name = Column(String(100), nullable=False)
    sector = Column(String(50), nullable=False, default="Unknown")
    asset_type = Column(String(20), nullable=False, default="stock")
    currency = Column(String(8), nullable=False, default="RUB")


class Quote(Base):
    __tablename__ = "quotes"
    __table_args__ = (
        UniqueConstraint("asset_id", "date", name="uq_quote_asset_date"),
    )

    id = Column(Integer, primary_key=True)
    asset_id = Column(Integer, ForeignKey("assets.id"), nullable=False)
    date = Column(Date, nullable=False)
    close = Column(Float, nullable=False)
    asset = relationship("Asset")

class WatchlistItem(Base):
    __tablename__ = "watchlist"
    __table_args__ = (
        UniqueConstraint("user_id", "asset_id", name="uq_watchlist_user_asset"),
    )

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, nullable=False, default=1)
    asset_id = Column(Integer, ForeignKey("assets.id"), nullable=False)
    asset = relationship("Asset")