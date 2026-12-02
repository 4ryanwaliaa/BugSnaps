from __future__ import annotations

import ipaddress
import re
from collections import deque
from typing import Any, Dict, List, Optional, Set, Tuple
from urllib.parse import parse_qsl, unquote, urlparse

SHORTENERS: Set[str] = {
    "bit.ly",
    "bitly.com",
    "tinyurl.com",
    "t.co",
    "ow.ly",
    "is.gd",
    "cutt.ly",
    "rebrand.ly",
    "shorturl.at",
    "lnkd.in",
    "buff.ly",
    "t.ly",
}

BRANDS: Tuple[Dict[str, Any], ...] = (
    {"name": "PayPal", "token": "paypal", "domains": ("paypal.com",)},
    {"name": "Google", "token": "google", "domains": ("google.com", "google.co.in")},
    {"name": "Microsoft", "token": "microsoft", "domains": ("microsoft.com", "microsoftonline.com")},
    {"name": "Apple", "token": "apple", "domains": ("apple.com", "icloud.com")},
    {"name": "Amazon", "token": "amazon", "domains": ("amazon.com", "amazon.in")},
    {"name": "Facebook", "token": "facebook", "domains": ("facebook.com", "fb.com")},
    {"name": "Instagram", "token": "instagram", "domains": ("instagram.com",)},
    {"name": "Netflix", "token": "netflix", "domains": ("netflix.com",)},
    {"name": "WhatsApp", "token": "whatsapp", "domains": ("whatsapp.com",)},
)

CONFUSABLES: Dict[str, str] = {
    "а": "a",
    "е": "e",
    "о": "o",
    "р": "p",
    "с": "c",
    "х": "x",
    "у": "y",
    "і": "i",
    "ј": "j",
    "ѕ": "s",
    "ӏ": "l",
    "ԁ": "d",
    "ɑ": "a",
    "ɡ": "g",
    "ο": "o",
    "ρ": "p",
    "α": "a",
    "ε": "e",
    "ι": "i",
    "κ": "k",
    "ν": "v",
    "τ": "t",
    "χ": "x",
    "υ": "y",
}

REDIRECT_NAMES: Set[str] = {
    "redirect",
    "redirect_uri",
    "redirect_url",
    "return",
    "returnurl",
    "return_url",
    "return_to",
    "continue",
    "next",
    "url",
    "dest",
    "destination",
}

INVISIBLE_CHAR_RE = re.compile(r"[\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]")
CONTROL_OR_SPACE_RE = re.compile(r"[\s\x00-\x1f\x7f\\]")
ACCOUNT_TERMS_RE = re.compile(r"(?:^|[.-])(login|signin|verify|verification|secure|account|password)(?:[.-]|$)", re.IGNORECASE)


def _looks_like_brand(part: str, token: str) -> bool:
    substitutions = {"0": "o", "1": "l", "3": "e", "5": "s"}
    normalized = "".join(substitutions.get(ch, ch) for ch in part.lower())
    if normalized == token:
        return True
    if len(token) < 6 or abs(len(normalized) - len(token)) > 1:
        return False
    if len(normalized) == len(token):
        diffs = [idx for idx in range(len(token)) if normalized[idx] != token[idx]]
        return len(diffs) == 1 or (
            len(diffs) == 2
            and diffs[1] == diffs[0] + 1
            and normalized[diffs[0]] == token[diffs[1]]
            and normalized[diffs[1]] == token[diffs[0]]
        )
    shorter = normalized if len(normalized) < len(token) else token
    longer = token if len(normalized) < len(token) else normalized
    i = 0
    j = 0
    skipped = False
    while i < len(shorter) and j < len(longer):
        if shorter[i] == longer[j]:
            i += 1
            j += 1
        elif not skipped:
            skipped = True
            j += 1
        else:
            return False
    return True


def _mentioned_brands(hostname: str) -> List[str]:
    host = hostname.rstrip(".")
    pieces = [p for p in re.split(r"[.-]", host) if p]
    matched: List[str] = []
    for brand in BRANDS:
        domains = brand["domains"]
        recognized = any(host == d or host.endswith(f".{d}") for d in domains)
        if not recognized and any(_looks_like_brand(piece, brand["token"]) for piece in pieces):
            matched.append(brand["name"])
    return matched


def decode_punycode_label(label: str) -> Optional[str]:
    if not label.lower().startswith("xn--") or len(label) > 63:
        return None
    encoded = label[4:]
    if not encoded:
        return None
    codepoints: List[int] = []
    delimiter = encoded.rfind("-")
    cursor = 0
    if delimiter >= 0:
        for ch in encoded[:delimiter]:
            if ord(ch) >= 128:
                return None
            codepoints.append(ord(ch))
        cursor = delimiter + 1

    n = 128
    i = 0
    bias = 72
    max_int = (1 << 53) - 1

    def adapt(delta: int, length: int, first: bool) -> int:
        delta = delta // (700 if first else 2)
        delta += delta // length
        k = 0
        while delta > 455:
            delta //= 35
            k += 36
        return k + (36 * delta) // (delta + 38)

    while cursor < len(encoded):
        old = i
        weight = 1
        k = 36
        while True:
            if cursor >= len(encoded):
                return None
            ch_ord = ord(encoded[cursor])
            cursor += 1
            if 48 <= ch_ord <= 57:
                digit = ch_ord - 22
            elif 97 <= ch_ord <= 122:
                digit = ch_ord - 97
            elif 65 <= ch_ord <= 90:
                digit = ch_ord - 65
            else:
                return None
            if digit > (max_int - i) // weight:
                return None
            i += digit * weight
            t = 1 if k <= bias else 26 if k >= bias + 26 else k - bias
            if digit < t:
                break
            if weight > max_int // (36 - t):
                return None
            weight *= 36 - t
            k += 36

        length = len(codepoints) + 1
        bias = adapt(i - old, length, old == 0)
        n += i // length
        i %= length
        if n > 0x10FFFF or (0xD800 <= n <= 0xDFFF):
            return None
        codepoints.insert(i, n)
        if len(codepoints) > 63:
            return None
        i += 1

    try:
        return "".join(chr(cp) for cp in codepoints)
    except ValueError:
        return None


def _unicode_brand_matches(hostname: str) -> List[str]:
    host = hostname.rstrip(".")
    labels = [decode_punycode_label(lbl) or lbl for lbl in host.split(".")]
    pieces = [part for lbl in labels for part in lbl.split("-") if part]
    matched: List[str] = []
    for brand in BRANDS:
        domains = brand["domains"]
        if any(host == d or host.endswith(f".{d}") for d in domains):
            continue
        found = False
        for piece in pieces:
            has_confusable = False
            skeleton_chars: List[str] = []
            for ch in piece.lower():
                if ch in CONFUSABLES:
                    has_confusable = True
                    skeleton_chars.append(CONFUSABLES[ch])
                else:
                    skeleton_chars.append(ch)
            if has_confusable and "".join(skeleton_chars) == brand["token"]:
                found = True
                break
        if found:
            matched.append(brand["name"])
    return matched


def _is_ip_host(hostname: str) -> bool:
    cleaned = hostname.strip("[]")
    try:
        ipaddress.ip_address(cleaned)
        return True
    except ValueError:
        return False


def _embedded_destinations(start_url: str, start_parsed: Any) -> Dict[str, Any]:
    queue: deque = deque([(start_url, start_parsed, 0)])
    hosts: List[str] = []
    hosts_seen: Set[str] = set()
    seen_urls: Set[str] = {start_url}
    examined = 0
    layers = 0
    userinfo = False
    truncated = False

    while queue and examined < 80:
        _, current, depth = queue.popleft()
        params = parse_qsl(current.query, keep_blank_values=True)
        if depth >= 3:
            if any(k.lower() in REDIRECT_NAMES for k, _ in params):
                truncated = True
            continue
        for key, value in params:
            examined += 1
            if examined > 80:
                truncated = True
                break
            if key.lower() not in REDIRECT_NAMES:
                continue
            candidate = value
            for _ in range(3):
                target_str = f"{current.scheme}:{candidate}" if candidate.startswith("//") else candidate
                parsed_target = urlparse(target_str)
                if parsed_target.scheme.lower() in ("http", "https") and parsed_target.hostname:
                    host = parsed_target.hostname.lower().rstrip(".")
                    if parsed_target.username or parsed_target.password:
                        userinfo = True
                    cur_host = (current.hostname or "").lower().rstrip(".")
                    if host != cur_host and host not in hosts_seen:
                        hosts_seen.add(host)
                        hosts.append(host)
                    layers = max(layers, depth + 1)
                    if target_str not in seen_urls:
                        if len(queue) >= 8:
                            truncated = True
                        else:
                            seen_urls.add(target_str)
                            queue.append((target_str, parsed_target, depth + 1))
                    break
                decoded = unquote(candidate)
                if decoded == candidate:
                    break
                candidate = decoded

    if queue or len(hosts) > 8:
        truncated = True
    return {
        "hosts": hosts[:8],
        "layers": layers,
        "userinfo": userinfo,
        "truncated": truncated,
    }


def refang_input(raw_input: str) -> Tuple[str, bool]:
    trimmed = (raw_input or "").strip()
    if len(trimmed) > 4096:
        return trimmed, False
    scheme = re.sub(r"^hxxp(s?)://", r"http\1://", trimmed, flags=re.IGNORECASE)
    match = re.match(r"^((?:https?://)?)([^/?#]*)(.*)$", scheme, flags=re.IGNORECASE)
    if match:
        normalized = match.group(1) + re.sub(r"\[\.\]|\(\.\)", ".", match.group(2)) + match.group(3)
    else:
        normalized = scheme
    return normalized, normalized != trimmed


def analyze_phishing_url(raw_input: str, refang: bool = True) -> Dict[str, Any]:
    trimmed = (raw_input or "").strip()
    was_defanged = False
    raw = trimmed
    if refang:
        raw, was_defanged = refang_input(trimmed)

    if not raw:
        return {"ok": False, "error": "Enter a URL or domain to review."}
    if len(raw) > 4096:
        return {"ok": False, "error": "Enter a URL shorter than 4,096 characters."}
    if CONTROL_OR_SPACE_RE.search(raw):
        return {"ok": False, "error": "Remove spaces, control characters, and backslashes from the URL."}

    non_http_schemes = {
        "javascript",
        "vbscript",
        "data",
        "mailto",
        "tel",
        "sms",
        "blob",
        "about",
        "file",
        "ftp",
        "ssh",
        "ws",
        "wss",
    }
    scheme_match = re.match(r"^([a-z][a-z\d+.-]*):", raw, flags=re.IGNORECASE)
    looks_like_host_port = False
    looks_like_userinfo = False
    if scheme_match:
        rest = raw[len(scheme_match.group(0)) :]
        looks_like_host_port = bool(re.match(r"^\d+(?:[/?#]|$)", rest))
        authority_head = raw.split("/", 1)[0].split("?", 1)[0].split("#", 1)[0]
        looks_like_userinfo = (
            "://" not in raw
            and "@" in authority_head
            and scheme_match.group(1).lower() not in non_http_schemes
        )
    if scheme_match and not re.match(r"^https?://", raw, flags=re.IGNORECASE):
        if scheme_match.group(1).lower() in ("http", "https") or (not looks_like_host_port and not looks_like_userinfo):
            return {"ok": False, "error": "Only HTTP and HTTPS URLs can be reviewed."}

    has_explicit_scheme = bool(re.match(r"^https?://", raw, flags=re.IGNORECASE))
    with_scheme = raw if has_explicit_scheme else f"https://{raw}"
    if re.match(r"^https?://[/?#]", with_scheme, flags=re.IGNORECASE):
        return {"ok": False, "error": "Enter a valid HTTP or HTTPS URL with a hostname."}

    try:
        parsed = urlparse(with_scheme)
        _ = parsed.port
    except ValueError:
        return {"ok": False, "error": "That URL could not be parsed. Check the address and try again."}

    if not parsed.hostname or parsed.scheme.lower() not in ("http", "https"):
        return {"ok": False, "error": "Enter a valid HTTP or HTTPS URL with a hostname."}

    # Ensure IDNA labels (Unicode hostname input) normalize to punycode ASCII like browser URL.
    raw_hostname = parsed.hostname.lower()
    try:
        ascii_hostname = raw_hostname.encode("idna").decode("ascii").lower()
    except UnicodeError:
        ascii_hostname = raw_hostname

    authority = with_scheme[with_scheme.find("//") + 2 :].split("/", 1)[0].split("?", 1)[0].split("#", 1)[0]
    host_part = authority.rsplit("@", 1)[-1]

    findings: List[Dict[str, str]] = []
    risk = 0

    def add(fid: str, title: str, detail: str, severity: str, weight: int) -> None:
        nonlocal risk
        findings.append({"id": fid, "title": title, "detail": detail, "severity": severity})
        risk += weight

    if was_defanged:
        add(
            "defanged-input",
            "Defanged address restored for parsing",
            "hxxp(s) and bracketed dots were normalized locally. No destination was opened.",
            "info",
            0,
        )
    if not has_explicit_scheme:
        add(
            "assumed-scheme",
            "HTTPS assumed for parsing",
            "No scheme was supplied, so HTTPS was assumed for this review.",
            "info",
            0,
        )
    if parsed.username or parsed.password or "@" in authority:
        add(
            "userinfo",
            "Address contains user information",
            "Text before @ can disguise the actual destination. Check the hostname shown above carefully.",
            "high",
            3,
        )
    if _is_ip_host(ascii_hostname):
        add(
            "ip-address",
            "Destination uses an IP address",
            "A numeric address can make the destination harder to recognize.",
            "moderate",
            1,
        )
    if any(lbl.startswith("xn--") for lbl in ascii_hostname.split(".")):
        add(
            "internationalized-domain",
            "Internationalized hostname",
            "This domain uses Punycode/IDN characters. Verify the spelling independently.",
            "moderate",
            1,
        )
    if INVISIBLE_CHAR_RE.search(raw):
        add(
            "invisible-characters",
            "Link includes invisible or directional characters",
            "Invisible or bidirectional characters can change how an address appears.",
            "moderate",
            1,
        )
    if re.search(r"%[\da-f]{2}", host_part, flags=re.IGNORECASE):
        add(
            "encoded-host",
            "Encoded hostname",
            "The address contains percent-encoded characters in its hostname.",
            "moderate",
            1,
        )
    if len(ascii_hostname) > 50:
        add(
            "long-host",
            "Long hostname",
            "A long hostname can obscure the actual destination.",
            "moderate",
            1,
        )
    labels = ascii_hostname.rstrip(".").split(".")
    if len(labels) >= 5 and not _is_ip_host(ascii_hostname):
        add(
            "many-labels",
            "Several hostname levels",
            "Multiple subdomains can make an address harder to interpret.",
            "moderate",
            1,
        )
    if ascii_hostname.rstrip(".") in SHORTENERS:
        add(
            "shortener",
            "Shortened link",
            "A short link hides its final destination. This review does not follow redirects.",
            "moderate",
            1,
        )
    mentioned = _mentioned_brands(ascii_hostname)
    if mentioned:
        add(
            "brand-lookalike",
            "Hostname resembles a known brand",
            f"The hostname contains text similar to {', '.join(mentioned)}, outside recognized domains for that brand.",
            "moderate",
            2,
        )
    unicode_brands = _unicode_brand_matches(ascii_hostname)
    if unicode_brands:
        add(
            "unicode-brand-lookalike",
            "Internationalized hostname resembles a brand",
            f"Characters in the hostname visually resemble {', '.join(unicode_brands)}.",
            "moderate",
            2,
        )
    embedded = _embedded_destinations(with_scheme, parsed)
    if embedded["hosts"]:
        add(
            "external-redirect-parameter",
            "Link contains another destination",
            "A redirect-like parameter contains a different hostname. No redirects were followed.",
            "moderate",
            1,
        )
    if embedded["layers"] >= 2 and embedded["hosts"]:
        add(
            "nested-destinations",
            "Multiple embedded URL layers",
            "A URL inside a redirect-like parameter contains another URL.",
            "moderate",
            1,
        )
    if embedded["userinfo"]:
        add(
            "nested-url-userinfo",
            "Embedded URL contains user information",
            "A URL within a redirect-like parameter contains text before @.",
            "high",
            2,
        )
    if embedded["truncated"]:
        add(
            "embedded-analysis-limit",
            "Some embedded links were not examined",
            "This review bounds how many URL parameters and destinations it processes.",
            "info",
            0,
        )
    if parsed.port is not None:
        add(
            "nonstandard-port",
            "Unusual web port",
            "The address uses a port other than standard web ports.",
            "info",
            0,
        )
    if ACCOUNT_TERMS_RE.search(ascii_hostname):
        add(
            "account-terms",
            "Account-related words in hostname",
            "Words such as login or verify appear in the hostname. Confirm the organization independently.",
            "moderate",
            1,
        )
    if parsed.scheme.lower() == "http":
        add(
            "http",
            "Connection is not HTTPS",
            "Information sent over HTTP is not encrypted in transit.",
            "moderate",
            1,
        )
    if len(raw) > 100:
        add(
            "long-url",
            "Long URL",
            "Long addresses can hide their destination or parameters.",
            "info",
            0,
        )

    verdict = "high-risk" if risk >= 3 else "review" if risk > 0 else "no-obvious-signals"
    return {
        "ok": True,
        "hostname": ascii_hostname,
        "normalizedUrl": with_scheme,
        "embeddedHosts": embedded["hosts"],
        "verdict": verdict,
        "findings": findings,
    }


def analyze_phishing_message(
    url: str,
    displayed_link: str = "",
    message_text: str = "",
) -> Dict[str, Any]:
    result = analyze_phishing_url(url)
    if not result.get("ok"):
        return result
    if len(displayed_link) > 4096:
        return {"ok": False, "error": "Enter displayed link text shorter than 4,096 characters."}
    if len(message_text) > 10000:
        return {"ok": False, "error": "Enter message text shorter than 10,000 characters."}

    findings = list(result["findings"])
    visible = displayed_link.strip()
    domain_shaped = bool(
        re.match(r"^(?:https?://)?(?:[^\s/@]+\.)+[^\s/@.]+(?::\d+)?(?:[/?#][^\s]*)?$", visible, flags=re.IGNORECASE)
    )
    mismatch = False
    if visible and domain_shaped:
        displayed = analyze_phishing_url(visible)
        if displayed.get("ok") and displayed["hostname"].rstrip(".") != result["hostname"].rstrip("."):
            mismatch = True
            findings.append(
                {
                    "id": "displayed-destination-mismatch",
                    "title": "Displayed address and destination differ",
                    "detail": (
                        f"The visible address points to {displayed['hostname']}, "
                        f"while the supplied destination is {result['hostname']}."
                    ),
                    "severity": "high",
                }
            )

    if re.search(
        r"\b(?:urgent(?:ly)?|immediately|right away|act now|within (?:\d+|twenty.four|24) (?:minutes?|hours?)|account (?:will be|is being) (?:closed|suspended|disabled))\b",
        message_text,
        flags=re.IGNORECASE,
    ):
        findings.append(
            {
                "id": "message-urgency",
                "title": "The message creates urgency",
                "detail": "Pressure to act quickly can discourage careful checks.",
                "severity": "moderate",
            }
        )
    if re.search(
        r"\b(?:password|passcode|one[ -]time (?:code|password)|verification code|security code|login code|recovery code|pin)\b",
        message_text,
        flags=re.IGNORECASE,
    ):
        findings.append(
            {
                "id": "message-credentials",
                "title": "The message mentions a password or security code",
                "detail": "Unexpected requests involving credentials or codes deserve verification.",
                "severity": "moderate",
            }
        )
    if re.search(
        r"\b(?:gift cards?|wire transfer|bank transfer|payment details|credit card|debit card|crypto(?:currency)?)\b",
        message_text,
        flags=re.IGNORECASE,
    ):
        findings.append(
            {
                "id": "message-payment",
                "title": "The message mentions payment or financial details",
                "detail": "Independently confirm unexpected payment requests using trusted contact details.",
                "severity": "moderate",
            }
        )

    verdict = (
        "high-risk"
        if mismatch or result["verdict"] == "high-risk"
        else "review"
        if any(f["severity"] != "info" for f in findings)
        else result["verdict"]
    )
    return {
        **result,
        "findings": findings,
        "verdict": verdict,
    }
