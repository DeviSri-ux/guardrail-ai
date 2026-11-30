from datetime import datetime
from typing import Dict, Tuple
from zoneinfo import ZoneInfo
from fastapi import Request

IST_ZONE = ZoneInfo("Asia/Kolkata")


def get_ist_now() -> Dict[str, str]:
    """Capture exact current time in Asia/Kolkata (IST) with millisecond precision."""
    now = datetime.now(IST_ZONE)
    ms = now.microsecond // 1000
    ist_date = now.strftime("%Y-%m-%d")
    ist_time = f"{now.strftime('%H:%M:%S')}.{ms:03d} IST"
    ist_timestamp = f"{ist_date} {ist_time}"
    return {
        "ist_date": ist_date,
        "ist_time": ist_time,
        "ist_timestamp": ist_timestamp,
    }


def extract_client_ip(request: Request) -> str:
    """Read the visitor's real IP address from proxy headers or socket connection."""
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        first_ip = forwarded.split(",")[0].strip()
        if first_ip:
            return first_ip
    real_ip = request.headers.get("x-real-ip")
    if real_ip:
        return real_ip.strip()
    if request.client and request.client.host:
        return request.client.host
    return "127.0.0.1"


def resolve_geo_metadata(ip: str) -> Tuple[str, str]:
    """Look up simple city/country and internet provider labels for an IP address."""
    if ip in ("127.0.0.1", "::1", "localhost") or ip.startswith("192.168.") or ip.startswith("10."):
        return ("Local Computer / Office Network", "Internal Company Network")

    prefix = ip.split(".")[0] if "." in ip else ""
    geo_map = {
        "185": ("Frankfurt, Germany", "Hetzner Cloud Server"),
        "45": ("Singapore", "DigitalOcean Cloud Server"),
        "103": ("Bengaluru, India", "Reliance Jio Network"),
        "49": ("Mumbai, India", "Bharti Airtel Network"),
        "198": ("Virginia, United States", "Amazon AWS Cloud"),
        "91": ("Amsterdam, Netherlands", "LeaseWeb Cloud Server"),
        "172": ("Dublin, Ireland", "Amazon Cloud Server"),
    }
    if prefix in geo_map:
        return geo_map[prefix]
    return ("Mumbai, India", "Public Internet Network")


def parse_user_agent(user_agent: str) -> Dict[str, object]:
    """Read browser, operating system, device type, and automated bot status."""
    ua = user_agent or "Unknown"
    ua_lower = ua.lower()

    bot_indicators = [
        "python-requests",
        "python-urllib",
        "httpx",
        "aiohttp",
        "curl/",
        "wget/",
        "scrapy",
        "postmanruntime",
        "insomnia",
        "playwright",
        "selenium",
        "headlesschrome",
        "go-http-client",
        "node-fetch",
        "bot",
    ]
    is_bot_script = any(sig in ua_lower for sig in bot_indicators)

    if "windows" in ua_lower:
        os_name = "Windows"
    elif "mac os x" in ua_lower or "macintosh" in ua_lower:
        os_name = "macOS"
    elif "ubuntu" in ua_lower or "linux" in ua_lower:
        os_name = "Linux"
    elif "android" in ua_lower:
        os_name = "Android"
    elif "iphone" in ua_lower or "ipad" in ua_lower:
        os_name = "iOS"
    else:
        os_name = "Linux Server" if is_bot_script else "Unknown Device"

    if "python-requests" in ua_lower:
        browser = "Python Script (Requests)"
    elif "httpx" in ua_lower:
        browser = "Python Script (HTTPX)"
    elif "curl/" in ua_lower:
        browser = "Command Line (cURL)"
    elif "playwright" in ua_lower or "headlesschrome" in ua_lower:
        browser = "Automated Browser"
    elif "edg/" in ua_lower:
        browser = "Microsoft Edge"
    elif "chrome/" in ua_lower and "safari/" in ua_lower:
        browser = "Google Chrome"
    elif "firefox/" in ua_lower:
        browser = "Mozilla Firefox"
    elif "safari/" in ua_lower:
        browser = "Apple Safari"
    else:
        browser = "Automated Tool" if is_bot_script else "Web Browser"

    if is_bot_script:
        device_type = "Automated Bot Script"
    elif "mobile" in ua_lower or "iphone" in ua_lower or "android" in ua_lower:
        device_type = "Mobile Phone"
    else:
        device_type = "Desktop Computer"

    return {
        "os": os_name,
        "browser": browser,
        "device_type": device_type,
        "is_bot_script": is_bot_script,
    }
