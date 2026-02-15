"""
DomenInfo — Local Server
Static fayllarni serve qiladi + WHOIS API proxy (CORS muammosiz)
Ishga tushirish: python server.py
"""

import http.server
import json
import os
import urllib.request
import urllib.error
import urllib.parse
from pathlib import Path

PORT = 8080
DIRECTORY = Path(__file__).parent


class DomenHandler(http.server.SimpleHTTPRequestHandler):
    """Static fayllar + /api/whois proxy endpoint."""

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(DIRECTORY), **kwargs)

    def do_GET(self):
        # ── API endpoint: /api/whois?domain=example.com ──
        if self.path.startswith("/api/whois"):
            self.handle_whois()
            return
        # ── Static files ──
        super().do_GET()

    def handle_whois(self):
        """RDAP orqali WHOIS ma'lumotlarini proxy qilish."""
        # Parse query string
        parsed = urllib.parse.urlparse(self.path)
        params = urllib.parse.parse_qs(parsed.query)
        domain = params.get("domain", [None])[0]

        if not domain:
            self.send_json(400, {"error": "Domen nomi kiritilmadi"})
            return

        domain = domain.strip().lower()

        # Try multiple RDAP sources
        sources = [
            f"https://rdap.org/domain/{domain}",
            f"https://rdap.verisign.com/com/v1/domain/{domain}",
            f"https://rdap.nic.uz/domain/{domain}",
        ]

        # Determine best source based on TLD
        tld = domain.split(".")[-1] if "." in domain else ""
        tld_sources = {
            "com": "https://rdap.verisign.com/com/v1/domain/",
            "net": "https://rdap.verisign.com/net/v1/domain/",
            "org": "https://rdap.org/domain/",
            "uz": "https://rdap.org/domain/",
            "io": "https://rdap.org/domain/",
            "me": "https://rdap.org/domain/",
            "dev": "https://rdap.org/domain/",
        }

        # Build source list: specific TLD source first, then generic
        ordered_sources = []
        if tld in tld_sources:
            ordered_sources.append(tld_sources[tld] + domain)
        ordered_sources.append(f"https://rdap.org/domain/{domain}")
        # Deduplicate
        seen = set()
        final_sources = []
        for s in ordered_sources:
            if s not in seen:
                seen.add(s)
                final_sources.append(s)

        last_error = None
        for rdap_url in final_sources:
            try:
                req = urllib.request.Request(
                    rdap_url,
                    headers={
                        "Accept": "application/rdap+json, application/json",
                        "User-Agent": "DomenInfo/1.0",
                    },
                )
                with urllib.request.urlopen(req, timeout=12) as resp:
                    data = json.loads(resp.read().decode("utf-8"))
                    self.send_json(200, data)
                    return
            except urllib.error.HTTPError as e:
                if e.code == 404:
                    last_error = ("NOT_FOUND", f"Domen topilmadi: {domain}")
                elif e.code == 429:
                    last_error = ("RATE_LIMIT", "So'rovlar limiti tugadi")
                else:
                    last_error = ("HTTP_ERROR", f"HTTP xatolik: {e.code}")
            except urllib.error.URLError as e:
                last_error = ("NETWORK", f"Tarmoq xatoligi: {str(e.reason)}")
            except Exception as e:
                last_error = ("UNKNOWN", str(e))

        # All sources failed
        if last_error:
            code = 404 if last_error[0] == "NOT_FOUND" else 500
            self.send_json(code, {
                "error": last_error[0],
                "message": last_error[1],
            })
        else:
            self.send_json(500, {"error": "UNKNOWN", "message": "Xatolik yuz berdi"})

    def send_json(self, status_code, data):
        """JSON javobni yuborish."""
        body = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status_code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, format, *args):
        """Log."""
        msg = format % args
        if "/api/whois" in msg:
            print(f"  [API] {msg}")
        elif "GET / " in msg or ".html" in msg or ".css" in msg or ".js" in msg:
            print(f"  [FILE] {msg}")


def main():
    print()
    print("  ==========================================")
    print("  |   DomenInfo Server                     |")
    print("  |   Professional WHOIS Lookup Platform   |")
    print(f"  |   http://localhost:{PORT}                |")
    print("  ==========================================")
    print()
    print("  Saytni brauzerda oching: http://localhost:8080")
    print("  Toxtatish uchun: Ctrl+C")
    print()

    server = http.server.HTTPServer(("", PORT), DomenHandler)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n  Server to'xtatildi. ✅")
        server.server_close()


if __name__ == "__main__":
    main()
