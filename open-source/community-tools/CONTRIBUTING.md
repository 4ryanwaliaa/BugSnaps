# Contributing to BugSnaps Community Tools

Thank you for helping improve BugSnaps' local Apache-2.0 tooling.

## Guidelines

1. **Zero external mandatory dependencies**: Keep Python community packages (`phishlens-cli`, `myrecon-cli`) and `endpointradar-edr` compatible with Python `>=3.9` using the standard library only. Keep `mypentest-community` on built-in Node ESM modules (`.mjs`, zero external npm dependencies).
2. **Offline-first unit tests**: Every new rule, parser, or CLI subcommand must include deterministic unit tests in `tests/` that run 100% offline using fixtures or local loopback servers (`127.0.0.1`).
3. **Authorized scope & honest limits**: Document what a check inspects and what it cannot prove. Never introduce claims such as "zero false positives" or "100% detection."
4. **License**: Contributions are submitted under the terms of the Apache License, Version 2.0 (`LICENSE`).
