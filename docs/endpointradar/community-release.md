# EndpointRadar Community and managed plans

Open `/endpointradar/network` for local CSV and capture analysis. The posture importer remains at `/endpointradar/app`. CSV accepts up to 10,000 rows and 2 MiB. Capture analysis accepts 32 MiB and 500,000 records. The examples under `public/downloads/endpointradar/examples` contain fictional addresses. The network view displays the source and observation time. It keeps raw captures on the device.

## Desktop candidates

Use Python 3.12, Rust, the Tauri 2 CLI and the OS build dependencies. Install the packages in `desktop/endpointradar/native/requirements.txt` and Pillow in an isolated environment. Run `python desktop/endpointradar/package.py` from the checkout. Build with `npx --yes --package @tauri-apps/cli@2 tauri build` from `desktop/endpointradar`. The GitHub desktop workflow produces candidate installers for Windows, macOS and Linux. A public release requires platform signing, macOS notarization and testing those installer artifacts. Linux Bluetooth discovery uses BlueZ and paired sync credentials use Secret Service. macOS uses Keychain and Windows uses Credential Manager.

A ten-minute code from a verified workspace administrator pairs one collector. Enrolling enables uploads of displayed device names, addresses, interface names, source states and timestamps. Router passwords are used locally for a single HTTPS request. Neighbor updates run every 15 minutes while the desktop app is open. Enable launch at login for ongoing coverage. Closing the app ends collection. Offline snapshots have a seven-day or 672-record local limit. The managed view shows latest source observations and daily counts. The separate Windows posture helper has its own schedule and verification status.

## Billing setup

Use the managed Firebase configuration in managed.md. New workspaces bill to their creator. Existing Managed subscriptions use the original provider-backed BugSnaps plan, its monthly or annual pricing, and its existing workspace limit. The original billing panel remains available for these accounts. Current or pending legacy subscriptions block a second checkout. The verified-account trial lasts seven days, once per account. Company plans pool active seats across their owner's workspaces. Disabling a computer releases its seat. Imported Wi-Fi and Bluetooth records consume zero seats.

Configure dedicated monthly subscriptions with no provider-side trial or setup fee. Pro is INR 799 or USD 9.99 and Business is INR 4999 or USD 59. Razorpay hosted subscriptions use 120 billing cycles. Use environment names prefixed with `ENDPOINTRADAR_`. PayPal uses `PAYPAL_MODE` (sandbox/live), `PAYPAL_CLIENT_ID`, `PAYPAL_SECRET`, `PAYPAL_WEBHOOK_ID`, and `PAYPAL_PRO_PLAN_ID` / `PAYPAL_BUSINESS_PLAN_ID`. Razorpay uses `RAZORPAY_KEY_ID`, `RAZORPAY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, and `RAZORPAY_PRO_PLAN_ID` / `RAZORPAY_BUSINESS_PLAN_ID`. Configure provider webhooks at `/endpointradar/api/webhook/paypal` and `/endpointradar/api/webhook/razorpay` for subscription and billing events. Provider secrets are server-only. Enable `ENDPOINTRADAR_CHECKOUT_ENABLED=true` in an isolated sandbox deployment first. Keep production checkout disabled until both regional flows, cancellations, reporting and existing bundle entitlements are reconciled.

A checkout stuck in creating requires provider-side reconciliation using the recorded operation ID and hashed owner. Inspect the provider before clearing any reservation. If a separately verified bundle is introduced, its coverage can be imported as a server-only `accounts/{hashedUid}/bundleProUntil` expiration in milliseconds. Only use a trusted paid entitlement record for migration. Browser-local bundle previews never grant managed access.

## Checks

Run `node scripts/check-endpointradar-network.mjs`, `node scripts/check-endpointradar-billing.cjs` and the managed Firebase emulator integration from managed.md. Compare Wi-Fi counts against the configured MikroTik access point and test permission denial, Bluetooth off, offline queue delivery, and reporting after an OS restart on each advertised platform.

