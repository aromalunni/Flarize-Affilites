"""
Redis Configuration and Utilities
Handles OTP storage, caching, and session management
"""
import redis
from typing import Optional
from datetime import timedelta
import json
from app.core.config import settings


class RedisClient:
    """Redis client for OTP storage and caching"""
    
    def __init__(self):
        """Initialize Redis connection"""
        # Get Redis configuration from settings
        redis_url = getattr(settings, 'REDIS_URL', 'redis://localhost:6379/0')
        
        try:
            self.client = redis.from_url(
                redis_url,
                decode_responses=True,
                socket_connect_timeout=5,
                socket_timeout=5
            )
            # Test connection
            self.client.ping()
            print(f"✅ Redis connected: {redis_url}")
        except (redis.ConnectionError, redis.TimeoutError) as e:
            print(f"⚠️ Redis connection failed: {e}")
            print("⚠️ Falling back to in-memory storage (NOT for production!)")
            self.client = None
            self._fallback_storage = {}
    
    def store_otp(self, email: str, otp: str, purpose: str, expire_minutes: int = 10):
        """
        Store OTP in Redis with expiration
        Key format: otp:{email}:{purpose}
        """
        key = f"otp:{email}:{purpose}"
        data = {
            "otp": otp,
            "email": email,
            "purpose": purpose
        }
        
        if self.client:
            try:
                self.client.setex(
                    key,
                    timedelta(minutes=expire_minutes),
                    json.dumps(data)
                )
                return True
            except Exception as e:
                print(f"Redis error storing OTP: {e}")
                # Fallback to in-memory
                self._fallback_storage[key] = data
                return True
        else:
            # In-memory fallback
            self._fallback_storage[key] = data
            return True
    
    def get_otp(self, email: str, purpose: str) -> Optional[dict]:
        """
        Retrieve OTP from Redis
        Returns dict with otp, email, purpose or None if not found/expired
        """
        key = f"otp:{email}:{purpose}"
        
        if self.client:
            try:
                data = self.client.get(key)
                if data:
                    return json.loads(data)
                return None
            except Exception as e:
                print(f"Redis error getting OTP: {e}")
                # Fallback to in-memory
                return self._fallback_storage.get(key)
        else:
            return self._fallback_storage.get(key)
    
    def delete_otp(self, email: str, purpose: str) -> bool:
        """Delete OTP after successful verification"""
        key = f"otp:{email}:{purpose}"
        
        if self.client:
            try:
                self.client.delete(key)
                return True
            except Exception as e:
                print(f"Redis error deleting OTP: {e}")
                if key in self._fallback_storage:
                    del self._fallback_storage[key]
                return True
        else:
            if key in self._fallback_storage:
                del self._fallback_storage[key]
            return True
    
    def rate_limit_check(self, key: str, max_attempts: int, window_seconds: int) -> bool:
        """
        Check if action is rate limited
        Returns True if allowed, False if rate limit exceeded
        """
        rate_key = f"rate_limit:{key}"
        
        if self.client:
            try:
                current = self.client.get(rate_key)
                if current and int(current) >= max_attempts:
                    return False
                
                # Increment counter
                pipe = self.client.pipeline()
                pipe.incr(rate_key)
                pipe.expire(rate_key, window_seconds)
                pipe.execute()
                return True
            except Exception as e:
                print(f"Redis error rate limit: {e}")
                return True  # Allow on error
        else:
            # In-memory fallback (basic implementation)
            if rate_key not in self._fallback_storage:
                self._fallback_storage[rate_key] = 1
            elif self._fallback_storage[rate_key] >= max_attempts:
                return False
            else:
                self._fallback_storage[rate_key] += 1
            return True
    
    def cache_set(self, key: str, value: any, expire_seconds: int = 300):
        """Set cache value with expiration"""
        if self.client:
            try:
                self.client.setex(
                    f"cache:{key}",
                    timedelta(seconds=expire_seconds),
                    json.dumps(value)
                )
            except Exception as e:
                print(f"Redis cache set error: {e}")
    
    def cache_get(self, key: str) -> Optional[any]:
        """Get cached value"""
        if self.client:
            try:
                data = self.client.get(f"cache:{key}")
                if data:
                    return json.loads(data)
            except Exception as e:
                print(f"Redis cache get error: {e}")
        return None
    
    def cache_delete(self, key: str):
        """Delete cached value"""
        if self.client:
            try:
                self.client.delete(f"cache:{key}")
            except Exception as e:
                print(f"Redis cache delete error: {e}")


# Global Redis instance
redis_client = RedisClient()
