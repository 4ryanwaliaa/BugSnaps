import next from "eslint-config-next/core-web-vitals";
import typescript from "eslint-config-next/typescript";

const config = [
  { ignores: [".next/**", "node_modules/**", "next-env.d.ts"] },
  ...next,
  ...typescript,
  {
    // New with eslint-config-next 16. They ask for rewrites, not bug fixes, so
    // the move to Next.js 16 keeps the rules the site was written against.
    rules: {
      "react-hooks/set-state-in-effect": "off",
      "react-hooks/refs": "off",
      "react-hooks/purity": "off",
      "react-hooks/immutability": "off",
      "react-hooks/preserve-manual-memoization": "off",
      "react-hooks/static-components": "off",
    },
  },
  { files: ["app/endpointradar/api/**/*.ts"], rules: { "@typescript-eslint/no-explicit-any": "off", "@typescript-eslint/no-unused-vars": "off" } },
  { files: ["app/use-cases/*/page.tsx"], rules: { "react-hooks/rules-of-hooks": "off" } },
  { files: ["components/mypentest/app/app-shell.tsx"], rules: { "@next/next/no-html-link-for-pages": "off" } },
  { files: ["components/site/google-analytics.tsx"], rules: { "prefer-rest-params": "off" } },
  { files: ["components/site/security-use-case-page.tsx"], rules: { "react/no-unescaped-entities": "off" } },
];

export default config;
