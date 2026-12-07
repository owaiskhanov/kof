# King of Fruits

A responsive King of Fruits site built with React, TypeScript, Vite, and Tailwind CSS. The landing page is the home route (`/`); visitors can open the Alphonso product page at `/product` by clicking the mango or a shop CTA. The depot-style order button lives in `components/ui/depot-order-button.tsx` and is integrated into the product card.

## Development

```sh
npm install
npm run dev
```

## Production build

```sh
npm run build
npm run preview
```

The project follows the shadcn/ui folder convention with reusable UI components in `components/ui`. The convention is configured in `components.json`; the `@` alias points to the repository root so imports such as `@/components/ui/...` work consistently.
