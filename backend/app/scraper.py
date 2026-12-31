import ipaddress, socket, time
import httpx
from bs4 import BeautifulSoup

def public_ip(host: str, port: int) -> str:
    try: ips = [i[4][0] for i in socket.getaddrinfo(host, port, type=socket.SOCK_STREAM)]
    except OSError: raise ValueError("Website not found")
    if not ips or not all(ipaddress.ip_address(i.split('%')[0]).is_global for i in ips):
        raise ValueError("This address is not allowed")
    return ips[0]

def fetch_text(link: str) -> str:
    url, end = httpx.URL(link), time.monotonic() + 20
    with httpx.Client(timeout=8, trust_env=False) as c:
        for _ in range(4):
            if url.scheme not in ("http", "https") or url.port not in (None, 80, 443) or url.userinfo:
                raise ValueError("Only normal http/https links are allowed")
            ip = public_ip(url.host, url.port or (443 if url.scheme == "https" else 80))
            # connect to the checked IP so DNS cannot change between check and use
            with c.stream("GET", url.copy_with(host=ip), headers={"Host": url.netloc.decode()},
                          extensions={"sni_hostname": url.host}) as r:
                if r.is_redirect:
                    url = url.join(r.headers["location"]); continue
                if r.status_code != 200: raise ValueError(f"Site returned {r.status_code}. Paste the text instead.")
                if "text/" not in r.headers.get("content-type", ""): raise ValueError("Not a text page")
                body = b""
                for chunk in r.iter_bytes():
                    body += chunk
                    if len(body) > 2_000_000 or time.monotonic() > end: raise ValueError("Page is too large or slow")
            soup = BeautifulSoup(body, "html.parser")
            for tag in soup(["script", "style", "nav", "header", "footer", "noscript", "form"]): tag.decompose()
            text = (soup.find("main") or soup.find("article") or soup).get_text("\n", strip=True)
            if len(text) < 200: raise ValueError("Could not read the policy. Paste the text instead.")
            return text[:100_000]
    raise ValueError("Too many redirects")
