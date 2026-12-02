# MyRecon Community CLI (`myrecon-cli`)

Local **Apache-2.0** Python `>=3.9` CLI (stdlib only) for authorized target scope validation, TLS certificate inspection, passive HTTP security header & CSP grading, and DNS record inspection.

## Local Usage

Run directly from source (works on Python 3.9+ and 3.13+ with zero installation):

```powershell
python open-source/community-tools/myrecon-cli/src/myrecon_community check-scope --target https://app.example.com --allow example.com
python open-source/community-tools/myrecon-cli/src/myrecon_community inspect-tls --host example.com
python open-source/community-tools/myrecon-cli/src/myrecon_community inspect-headers --url https://example.com
python open-source/community-tools/myrecon-cli/src/myrecon_community dns --domain example.com --types A AAAA TXT
```

Optional editable install inside a virtualenv with `setuptools>=64.0`:

```powershell
python -m pip install -e ./open-source/community-tools/myrecon-cli
```

Only inspect domains and networks you own or have explicit written authorization to assess.
