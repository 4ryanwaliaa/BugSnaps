/*
 * Pages with their own security policy in next.config.ts: they sign people in
 * or take a payment. A browser keeps the first page's policy during client-side
 * navigation, which would block both, so links to these are full page loads.
 */
const OWN_DOCUMENT = /^\/(?:my-sites|mypentest\/app|endpointradar\/(?:app|managed|scan)|phishing-detector\/team|email-breach-check\/report|plans)(?:[/?#]|$)/;

export const needsFullPageLoad = (href: string) => OWN_DOCUMENT.test(href);
