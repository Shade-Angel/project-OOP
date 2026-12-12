from sqlalchemy import(
    BigInteger, Date, Float, ForeignKey, Integer, String, UniqueConstraint
)
from sqlalchemy.orm import relationship,Mapped, mapped_column
from webapp.database import Base
from datetime import date as dt_date

class Asset(Base):
    __tablename__ = "assets"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    ticker: Mapped[str] = mapped_column(String(16), unique=True, nullable=False)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    sector: Mapped[str] = mapped_column(String(50), nullable=False, default="Unknown")
    asset_type: Mapped[str] = mapped_column(String(20), nullable=False, default="stock")
    currency: Mapped[str] = mapped_column(String(8), nullable=False, default="RUB")


class Quote(Base):
    __tablename__ = "quotes"
    __table_args__ = (
        UniqueConstraint("asset_id", "date", name="uq_quote_asset_date"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    asset_id: Mapped[int] = mapped_column(Integer, ForeignKey("assets.id"), nullable=False)
    date: Mapped[dt_date] = mapped_column(Date, nullable=False)
    close: Mapped[float] = mapped_column(Float, nullable=False)
    volume:Mapped[int] = mapped_column(BigInteger, nullable=False, default=0)
    asset: Mapped["Asset"] = relationship("Asset")

class WatchlistItem(Base):
    __tablename__ = "watchlist"
    __table_args__ = (
        UniqueConstraint("user_id", "asset_id", name="uq_watchlist_user_asset"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    asset_id: Mapped[int] = mapped_column(Integer, ForeignKey("assets.id"), nullable=False)
    asset: Mapped["Asset"] = relationship("Asset")