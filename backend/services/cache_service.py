import hashlib
import json
import os
from datetime import datetime, timedelta, timezone
from typing import Any, Optional

from supabase import create_client, Client
from dotenv import load_dotenv

load_dotenv()

_client: Optional[Client] = None

CACHE_TTL_HOURS = 24


def _get_client() -> Optional[Client]:
    global _client
    if _client is None:
        url = os.getenv("NEXT_PUBLIC_SUPABASE_URL")
        key = os.getenv("SUPABASE_SERVICE_ROLE_KEY")
        if url and key:
            _client = create_client(url, key)
    return _client


def _make_key(namespace: str, params: dict) -> str:
    raw = f"{namespace}:{json.dumps(params, sort_keys=True)}"
    return hashlib.sha256(raw.encode()).hexdigest()[:64]


async def get_cached(namespace: str, params: dict) -> Optional[Any]:
    client = _get_client()
    if not client:
        return None
    key = _make_key(namespace, params)
    try:
        result = (
            client.table("api_cache")
            .select("value, expires_at")
            .eq("cache_key", key)
            .single()
            .execute()
        )
        if result.data:
            expires_at = datetime.fromisoformat(result.data["expires_at"])
            if expires_at > datetime.now(timezone.utc):
                return result.data["value"]
            # expired — delete it
            client.table("api_cache").delete().eq("cache_key", key).execute()
    except Exception:
        pass
    return None


async def set_cached(namespace: str, params: dict, value: Any) -> None:
    client = _get_client()
    if not client:
        return
    key = _make_key(namespace, params)
    expires_at = (datetime.now(timezone.utc) + timedelta(hours=CACHE_TTL_HOURS)).isoformat()
    try:
        client.table("api_cache").upsert(
            {
                "cache_key": key,
                "namespace": namespace,
                "value": value,
                "expires_at": expires_at,
                "created_at": datetime.now(timezone.utc).isoformat(),
            }
        ).execute()
    except Exception:
        pass
