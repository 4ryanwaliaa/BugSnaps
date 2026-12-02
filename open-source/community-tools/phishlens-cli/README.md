# PhishLens Community CLI (`phishlens-cli`)

Local **Apache-2.0** Python `>=3.9` CLI (stdlib only) for lexical phishing URL review and offline `.eml` header authentication checks. Never connects to submitted URLs.

## Local Usage

Run directly from source (works on Python 3.9+ and 3.13+ with zero installation):

```powershell
python open-source/community-tools/phishlens-cli/src/phishlens_community inspect-url "hxxps://paypa1[.]com@evil.example/login" --format json
python open-source/community-tools/phishlens-cli/src/phishlens_community inspect-batch urls.txt --format text
python open-source/community-tools/phishlens-cli/src/phishlens_community inspect-eml suspicious.eml --format json
```

Optional editable install inside a virtualenv with `setuptools>=64.0`:

```powershell
python -m pip install -e ./open-source/community-tools/phishlens-cli
```
