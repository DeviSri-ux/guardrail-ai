import time
from collections import defaultdict, deque
from typing import Deque, Dict, Optional, Tuple


class AutoKillSwitch:
    """
    Automatic rate-limit blocker.
    If one IP sends 5+ blocked attack messages within 60 seconds,
    automatically block that IP for 15 minutes (~1ms lookup).
    """

    def __init__(self, threshold: int = 5, window_seconds: int = 60, ban_seconds: int = 900):
        self.threshold = threshold
        self.window_seconds = window_seconds
        self.ban_seconds = ban_seconds
        self._attempts: Dict[str, Deque[float]] = defaultdict(deque)
        self._temp_bans: Dict[str, Tuple[float, str]] = {}

    def check_ban(self, ip: str) -> Tuple[bool, Optional[str], Optional[int]]:
        now = time.monotonic()
        ban = self._temp_bans.get(ip)
        if not ban:
            return False, None, None
        expires_at, reason = ban
        if now >= expires_at:
            del self._temp_bans[ip]
            return False, None, None
        remaining = int(expires_at - now)
        return True, reason, max(remaining, 1)

    def record_malicious_attempt(self, ip: str) -> Tuple[bool, int]:
        """Count a blocked attempt and start a 15-minute block if the limit is reached."""
        now = time.monotonic()
        q = self._attempts[ip]
        cutoff = now - self.window_seconds
        while q and q[0] < cutoff:
            q.popleft()
        q.append(now)

        if len(q) >= self.threshold:
            reason = (
                f"Auto-blocked: {len(q)} attack attempts in {self.window_seconds} seconds"
            )
            self._temp_bans[ip] = (now + self.ban_seconds, reason)
            q.clear()
            return True, self.ban_seconds
        return False, len(q)

    def clear_ip(self, ip: str) -> None:
        self._temp_bans.pop(ip, None)
        self._attempts.pop(ip, None)

    def active_temp_bans(self) -> Dict[str, Tuple[int, str]]:
        now = time.monotonic()
        active: Dict[str, Tuple[int, str]] = {}
        expired = []
        for ip, (expires_at, reason) in self._temp_bans.items():
            if now >= expires_at:
                expired.append(ip)
            else:
                active[ip] = (max(int(expires_at - now), 1), reason)
        for ip in expired:
            del self._temp_bans[ip]
        return active
