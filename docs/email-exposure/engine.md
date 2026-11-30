# Email Breach Check pass: what the MyPentest engine must add

The site's full email report (`/email-breach-check/report`) is unlocked by a
**separate plan**: the Email Breach Check pass, **₹99 for 30 days**, paid once
and not renewed automatically. It must never replace or change an account's
MyPentest plan, so the engine records it as an **add-on entitlement**, not as
`billing/{uid}`.

The site side is built and waits on the engine side
(`lib/email-exposure/access.ts`, `components/email-exposure/full-report.tsx`).
Until the engine side ships, signed-in users see the pay button, but
`create-order` refuses the plan id, so nobody can be charged for something
they can't get.

## Contract the site relies on

1. **Catalog**: a new entry in `plans.json` (and so in `plans/` in the
   database):

   ```json
   "email_exposure": {
     "title": "Email Breach Check",
     "price": 9900, "currency": "INR", "periodDays": 30,
     "public": false, "purchasable": true, "addon": "email_exposure",
     "scans": 0, "perks": []
   }
   ```

   - `public: false` keeps it out of the MyPentest plan cards and the
     `/pricing` plan grid. The site shows this pass on its own.
   - Any field the plan model needs that doesn't apply gets a neutral value:
     no scans, no severities, no exports.

2. **`POST /api/billing/create-order` `{plan: "email_exposure", cycle: "monthly"}`**
   - Prices it from the catalog like any plan.
   - **Skips the "you're on a pricier plan" 409.** That check exists to
     protect pentest plans from being replaced. An add-on replaces nothing,
     so a Plus or Operator customer must be able to buy it.
   - **No offer discount.** `OfferBook` offers belong to MyPentest. Charge
     list price, and don't let this purchase end a running offer.
   - Records `payments/{uid}/{orderId}` as usual, with
     `addon: "email_exposure"`.

3. **`POST /api/billing/verify-payment`**: same signature and ownership
   checks. Only `apply_payment` differs for an add-on order:
   - Write `addons/{uid}/email_exposure =
     { expiresAt, paymentId, orderId, updatedAt }`.
   - `expiresAt = max(now, current expiresAt) + periodDays`, so renewing
     early adds time and never loses any.
   - **Do not touch `billing/{uid}`** or the account's scans and credits.
   - Same-payment retries must stay idempotent, as they are now.

4. **`GET /api/billing`** adds one field. Everything else stays as it is:

   ```json
   "addons": { "email_exposure": { "expires_at": "2026-12-30T10:00:00Z" } }
   ```

   - Send `expires_at: null`, or leave the key out, when the account has
     never bought the pass.
   - The site treats the pass as active while `expires_at` is in the future.

5. **`database.rules.json`**:
   - `addons/{uid}` is written only by the engine (admin), never by clients.
   - Owner read is optional; the site reads it through `/api/billing`.

6. **PayPal (later)**: international checkout isn't offered on the site yet.
   When it is, add a USD price for `email_exposure` to the PayPal price
   table, and add the same add-on branch to the PayPal capture grant.

## Tests the engine change should include

- A Plus account buys `email_exposure`:
  - its plan, subscription and scan credits are unchanged;
  - `addons/{uid}/email_exposure.expiresAt` is about 30 days ahead.
- Buying again before expiry extends from the current `expiresAt`, not from
  now.
- An active MyPentest offer isn't applied to, or consumed by, an
  `email_exposure` order.
- Verifying the same payment twice grants once.
- `GET /api/billing` returns `addons.email_exposure.expires_at`.
- The `/billing` page's plan lists don't show `email_exposure`.
