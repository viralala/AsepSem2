import os
import re
from contextlib import asynccontextmanager
from typing import Callable

from dotenv import load_dotenv
from fastapi import FastAPI, Request
from fastapi.responses import Response
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.util import get_remote_address
from starlette.middleware.base import BaseHTTPMiddleware

load_dotenv()

from routers import chat, genes, organisms, predict, sequences

limiter = Limiter(key_func=get_remote_address)

# Allowed origin patterns (exact match or regex for Vercel preview URLs)
_ALLOWED_ORIGINS_EXACT = {
    "http://localhost:3000",
    "http://localhost:3001",
    "http://localhost:3005",
    os.getenv("FRONTEND_URL", ""),
}
_VERCEL_PATTERN = re.compile(r"^https://[a-z0-9\-]+-[a-z0-9]+\.vercel\.app$")


def _is_allowed_origin(origin: str) -> bool:
    if origin in _ALLOWED_ORIGINS_EXACT:
        return True
    if _VERCEL_PATTERN.match(origin):
        return True
    return False


class DynamicCORSMiddleware(BaseHTTPMiddleware):
    """CORS middleware that supports Vercel preview-URL wildcards."""

    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        origin = request.headers.get("origin", "")

        # Handle preflight OPTIONS requests explicitly
        if request.method == "OPTIONS":
            response = Response(status_code=200)
            if origin and _is_allowed_origin(origin):
                response.headers["Access-Control-Allow-Origin"] = origin
                response.headers["Access-Control-Allow-Credentials"] = "true"
                response.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS"
                response.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
                response.headers["Access-Control-Max-Age"] = "600"
                response.headers["Vary"] = "Origin"
            return response

        response = await call_next(request)
        if origin and _is_allowed_origin(origin):
            response.headers["Access-Control-Allow-Origin"] = origin
            response.headers["Access-Control-Allow-Credentials"] = "true"
            response.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS"
            response.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
            response.headers["Vary"] = "Origin"
        return response


@asynccontextmanager
async def lifespan(app: FastAPI):
    print("BioAI backend starting up...")
    yield
    print("BioAI backend shutting down.")


app = FastAPI(
    title="BioAI API",
    description="Unified biomedical and genomic data platform API",
    version="1.0.0",
    lifespan=lifespan,
)

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)
app.add_middleware(DynamicCORSMiddleware)

app.include_router(genes.router, prefix="/api/v1")
app.include_router(sequences.router, prefix="/api/v1")
app.include_router(predict.router, prefix="/api/v1")
app.include_router(chat.router, prefix="/api/v1")
app.include_router(organisms.router, prefix="/api/v1")


@app.get("/")
async def root():
    return {"status": "ok", "service": "BioAI API", "version": "1.0.0"}


@app.get("/health")
async def health():
    return {"status": "healthy"}
