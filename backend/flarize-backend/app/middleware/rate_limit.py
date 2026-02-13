"""
Rate Limiting Middleware
Prevents API abuse with configurable rate limits
"""
from fastapi import Request, HTTPException
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware
from collections import defaultdict
from datetime import datetime, timedelta
from typing import Dict, Tuple
import time


class RateLimitMiddleware(BaseHTTPMiddleware):
    """
    Simple in-memory rate limiting
    For production, use Redis-based rate limiting
    """
    
    def __init__(self, app, requests_per_minute: int = 60):
        super().__init__(app)
        self.requests_per_minute = requests_per_minute
        # Store: {ip: [(timestamp1, endpoint1), (timestamp2, endpoint2), ...]}
        self.request_counts: Dict[str, list] = defaultdict(list)
        
        # Endpoint-specific limits (stricter for sensitive operations)
        self.endpoint_limits = {
            "/api/auth/send-otp": 3,  # Max 3 OTP requests per minute
            "/api/auth/register": 5,   # Max 5 registration attempts per minute
            "/api/auth/login": 10,      # Max 10 login attempts per minute
            "/api/withdrawals/request": 5,  # Max 5 withdrawal requests per minute
        }
        
        # Cleanup old entries every 5 minutes
        self.last_cleanup = time.time()
        self.cleanup_interval = 300  # 5 minutes
    
    def _get_client_ip(self, request: Request) -> str:
        """Extract client IP from request"""
        forwarded = request.headers.get("X-Forwarded-For")
        if forwarded:
            return forwarded.split(",")[0].strip()
        
        real_ip = request.headers.get("X-Real-IP")
        if real_ip:
            return real_ip
        
        return request.client.host if request.client else "unknown"
    
    def _cleanup_old_requests(self):
        """Remove requests older than 1 minute"""
        current_time = time.time()
        if current_time - self.last_cleanup < self.cleanup_interval:
            return
        
        cutoff = datetime.now() - timedelta(minutes=1)
        for ip in list(self.request_counts.keys()):
            self.request_counts[ip] = [
                (ts, endpoint) for ts, endpoint in self.request_counts[ip]
                if ts > cutoff
            ]
            # Remove IP if no recent requests
            if not self.request_counts[ip]:
                del self.request_counts[ip]
        
        self.last_cleanup = current_time
    
    async def dispatch(self, request: Request, call_next):
        """Process request with rate limiting"""
        
        # Skip rate limiting for health checks
        if request.url.path in ["/", "/health", "/api/health"]:
            return await call_next(request)
        
        # Periodic cleanup
        self._cleanup_old_requests()
        
        client_ip = self._get_client_ip(request)
        endpoint = request.url.path
        current_time = datetime.now()
        
        # Get rate limit for this endpoint (default or specific)
        rate_limit = self.endpoint_limits.get(endpoint, self.requests_per_minute)
        
        # Check recent requests from this IP to this endpoint
        recent_requests = self.request_counts[client_ip]
        one_minute_ago = current_time - timedelta(minutes=1)
        
        # Count requests to this specific endpoint in the last minute
        endpoint_requests = [
            ts for ts, ep in recent_requests
            if ep == endpoint and ts > one_minute_ago
        ]
        
        if len(endpoint_requests) >= rate_limit:
            return JSONResponse(
                status_code=429,
                content={
                    "detail": f"Rate limit exceeded. Maximum {rate_limit} requests per minute.",
                    "retry_after": 60
                }
            )
        
        # Record this request
        self.request_counts[client_ip].append((current_time, endpoint))
        
        # Process request
        response = await call_next(request)
        
        # Add rate limit headers
        remaining = max(0, rate_limit - len(endpoint_requests) - 1)
        response.headers["X-RateLimit-Limit"] = str(rate_limit)
        response.headers["X-RateLimit-Remaining"] = str(remaining)
        response.headers["X-RateLimit-Reset"] = str(int((current_time + timedelta(minutes=1)).timestamp()))
        
        return response


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    """Add security headers to all responses"""
    
    async def dispatch(self, request: Request, call_next):
        response = await call_next(request)
        
        # Security headers
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["X-XSS-Protection"] = "1; mode=block"
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        
        # Content Security Policy
        response.headers["Content-Security-Policy"] = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';"
        
        return response
