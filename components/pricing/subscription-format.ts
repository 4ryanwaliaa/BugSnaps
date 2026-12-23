/** Wording shared by the plan panels (MyPentest, PhishLens, EndpointRadar). */

export function day(iso: string | null | undefined): string {
  if (!iso) return "the end of the period";
  return new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" });
}

/** Paise or cents, as a price. */
export function money(smallest: number, currency: "INR" | "USD"): string {
  const amount = smallest / 100;
  return currency === "INR" ? `₹${amount.toLocaleString("en-IN")}` : `US$${amount.toFixed(2)}`;
}

/** What a failed payment means now, and what to do about it. */
export function unpaidText(state: { provider: "razorpay" | "paypal" | null; retrying?: boolean; period_end: string | null }): string {
  const name = state.provider === "razorpay" ? "Razorpay" : "PayPal";
  if (state.retrying === false) {
    return state.period_end
      ? `${name} has paused renewals, so nothing more is due. You have access until ${day(state.period_end)}.`
      : `Your last payment didn't go through, and ${name} has stopped trying. To start again, cancel this subscription first, then choose how to pay.`;
  }
  const check = state.provider === "razorpay" ? "check your card or UPI app" : "check the card or balance in your PayPal account";
  return `Your last payment didn't go through. ${name} tries again by itself over the next days, so ${check}. Your plan opens again once it's paid.`;
}
