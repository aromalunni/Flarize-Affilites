"""
CSRF Protection Middleware
Protects against Cross-Site Request Forgery attacks
"""
from fastapi import Request, HTTPException
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware
import secrets
from typing import Dict
import time


class CSRFMiddleware(BaseHTTPMiddleware):
    """
    CSRF protection for state-changing operations
    Uses double-submit cookie pattern
    """
    
    def __init__(self, app, secret_key: str):
        super().__init__(app)
        self.secret_key = secret_key
        # Store tokens with expiry (simple in-memory, use Redis for production)
        self.tokens: Dict[str, float] = {}
        self.token_lifetime = 3600  # 1 hour
    
    def _generate_token(self) -> str:
        """Generate a new CSRF token"""
        token = secrets.token_urlsafe(32)
        self.tokens[token] = time.time() + self.token_lifetime
        return token
    
    def _clean_expired_tokens(self):
        """Remove expired tokens"""
        current_time = time.time()
        expired = [token for token, expiry in self.tokens.items() if expiry < current_time]
        for token in expired:
            del self.tokens[token]
    
    def _validate_token(self, token: str) -> bool:
        """Validate CSRF token"""
        if not token or token not in self.tokens:
            return False
        
        # Check expiry
        if self.tokens[token] < time.time():
            del self.tokens[token]
            return False
        
        return True
    
    async def dispatch(self, request: Request, call_next):
        """Process request with CSRF protection"""
        
        # Periodic cleanup
        if len(self.tokens) > 1000:  # Cleanup when too many tokens
            self._clean_expired_tokens()
        
        # Skip CSRF for safe methods (GET, HEAD, OPTIONS)
        if request.method in ["GET", "HEAD", "OPTIONS"]:
            response = await call_next(request)
            
            # Add CSRF token to response for future use
            if request.url.path.startswith("/api/"):
                csrf_token = self._generate_token()
                response.headers["X-CSRF-Token"] = csrf_token
            
            return response
        
        # Skip CSRF for specific endpoints (like login, register)
        exempt_paths = [
            "/api/auth/login",
            "/api/auth/register",
            "/api/auth/send-otp",
            "/api/auth/verify-otp",
            "/api/health",
            "/api/docs",
            "/api/redoc"
        ]
        
        if any(request.url.path.startswith(path) for path in exempt_paths):
            return await call_next(request)
        
        # For state-changing methods, validate CSRF token
        csrf_token = request.headers.get("X-CSRF-Token") or request.headers.get("X-CSRFToken")
        
        if not csrf_token:
            return JSONResponse(
                status_code=403,
                content={
                    "detail": "CSRF token missing. Include X-CSRF-Token header.",
                    "error_code": "csrf_token_missing"
                }
            )
        
        if not self._validate_token(csrf_token):
            return JSONResponse(
                status_code=403,
                content={
                    "detail": "Invalid or expired CSRF token.",
                    "error_code": "csrf_token_invalid"
                }
            )
        
        # Process request
        response = await call_next(request)
        
        # Refresh token in response
        new_token = self._generate_token()
        response.headers["X-CSRF-Token"] = new_token
        
        return response
