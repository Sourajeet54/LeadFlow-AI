
import uuid

from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    Numeric,
    DateTime,
    func
)
from sqlalchemy.dialects.postgresql import UUID

from .connection import Base


class Lead(Base):

    __tablename__ = "leads"

    id = Column(Integer, primary_key=True, index=True)

    lead_id = Column(
        UUID(as_uuid=True),
        unique=True,
        nullable=False,
        default=uuid.uuid4
    )

    name = Column(String(100), nullable=False)
    email = Column(String(255), unique=True, nullable=False)
    phone = Column(String(20), nullable=False)

    company = Column(String(150), nullable=True)
    requirements = Column(Text, nullable=False)

    budget = Column(Numeric(12, 2), nullable=True)

    status = Column(String(30), default="Qualified")
    category = Column(String(20))
    priority = Column(String(20))

    score = Column(Integer)
    reasoning = Column(Text)
    next_action = Column(Text)

    created_at = Column(
        DateTime,
        server_default=func.now()
    )
