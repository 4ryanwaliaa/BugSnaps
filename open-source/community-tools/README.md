# BugSnaps Community Tools (`Apache-2.0`)

Local open-source community edition helpers and CLI utilities for **PhishLens**, **MyRecon**, and **MyPentest**, licensed under the **Apache License, Version 2.0** (`LICENSE`).

> **Local-only repository notice:** All packages in `open-source/community-tools/` are maintained locally in this repository for offline and local-workspace use. They are not published to PyPI or npm.

## Included Packages

| Package | Path | Runtime | Purpose |
| --- | --- | --- | --- |
| `phishlens-community` | `open-source/community-tools/phishlens-cli/` | Python `>=3.9` (stdlib only) | Local URL defanging, RFC 3492 Punycode decoding, homoglyph/brand-lookalike checks, and offline `.eml` header authentication inspection. |
| `myrecon-community` | `open-source/community-tools/myrecon-cli/` | Python `>=3.9` (stdlib only) | Authorized scope validator (domain allowlist + CIDR/private-IP guard), TLS certificate inspection, HTTP security header & CSP grading, and DNS record inspection. |
| `mypentest-community` | `open-source/community-tools/mypentest-community/` | Node `>=20` ESM (zero npm deps) | Local target scope validation, exported MyPentest JSON & SARIF 2.1.0 severity/confidence gate helper, and HMAC-SHA256 webhook signature verifier. |

## Running All Community Tools & Tests Locally

```powershell
# PhishLens Community (Python 3.9+ / 3.13+, zero-install)
python open-source/community-tools/phishlens-cli/src/phishlens_community inspect-url "hxxps://paypa1[.]com@evil.example/login" --format json
python -m unittest discover -s open-source/community-tools/phishlens-cli/tests -v

# MyRecon Community (Python 3.9+ / 3.13+, zero-install)
python open-source/community-tools/myrecon-cli/src/myrecon_community check-scope --target https://app.example.com --allow example.com
python -m unittest discover -s open-source/community-tools/myrecon-cli/tests -v

# MyPentest Community (Node 22 native test runner)
node --test open-source/community-tools/mypentest-community/tests/*.test.mjs
```

See `CONTRIBUTING.md` for contribution rules and `SECURITY.md` for responsible vulnerability disclosure.
