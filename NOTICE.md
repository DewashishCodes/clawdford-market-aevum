# Notices

Clawdford Market is released under the MIT License (see `LICENSE`).

## Third-party software

| Component | License | Use |
|---|---|---|
| [OpenZeppelin Contracts v5.1.0](https://github.com/OpenZeppelin/openzeppelin-contracts) | MIT | Contract building blocks (git submodule, pinned) |
| [forge-std v1.9.4](https://github.com/foundry-rs/forge-std) | MIT / Apache-2.0 | Contract tests and scripts (git submodule) |
| [viem](https://github.com/wevm/viem) | MIT | Chain client |
| [TypeScript](https://github.com/microsoft/TypeScript) | Apache-2.0 | Language |
| [Vitest](https://github.com/vitest-dev/vitest) | MIT | Tests |
| [tsx](https://github.com/privatenumber/tsx) | MIT | Script runner |
| [zod](https://github.com/colinhacks/zod) | MIT | x402 and API schemas |
| [Express](https://github.com/expressjs/express) | MIT | Facilitator and demo seller servers |
| [MCP TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk) | MIT | MCP server |
| [esbuild](https://github.com/evanw/esbuild) | MIT | Bundles the MCP server for `npx` |
| [Next.js](https://github.com/vercel/next.js) | MIT | Web app |
| [React](https://github.com/facebook/react) | MIT | Web app |
| [Tailwind CSS](https://github.com/tailwindlabs/tailwindcss) | MIT | Web app styles |
| [DefinitelyTyped](https://github.com/DefinitelyTyped/DefinitelyTyped) (`@types/*`) | MIT | Type definitions |

## Landing page (`landing/`)

| Component | License | Use |
|---|---|---|
| [Vite](https://github.com/vitejs/vite) | MIT | Build |
| [Phosphor Icons core](https://github.com/phosphor-icons/core) | MIT | Interface icons |
| [Simple Icons](https://github.com/simple-icons/simple-icons) | CC0-1.0 | Company and tool logos in the tech section. The marks themselves are trademarks of their owners, shown only to name the tools the project uses |
| [Fontsource](https://github.com/fontsource/fontsource) | MIT (fonts under OFL, below) | Self-hosted fonts |
| [MyClawd](https://github.com/CodeChrisB/MyClawd) by CodeChrisB | No license file; used in full with the owner's permission | Pixel toolkit vendored in `landing/pixel/toolkit` (see `landing/pixel/VENDORED.md`); attributed in the page footer |

- The QDay logo (`landing/public/brand/qday.svg`, recoloured to ink) is QDay's mark, used to show which chain the project runs on. The pixel Q coin is our own drawing after it.
- Clawd is Anthropic's character, used as a non commercial fan tribute; the project is not affiliated with or endorsed by Anthropic (also stated in the page footer).
- The arrival video (`landing/public/media/arrival.mp4`) was generated with Google Veo for this project.

## Fonts

Loaded from Google Fonts through `next/font` in the web app, and self-hosted through Fontsource on the landing page.

| Font | License |
|---|---|
| [Barlow and Barlow Condensed](https://github.com/jpt/barlow) | SIL Open Font License 1.1 |
| [IBM Plex Mono](https://github.com/IBM/plex) | SIL Open Font License 1.1 |
| [Noto Sans Devanagari](https://github.com/notofonts/devanagari) | SIL Open Font License 1.1 |

## Aevum Starter Kit

No code from the [Aevum Starter Kit](https://github.com/qday-io/aevum-starter-kit) (MIT, PQA Labs) is used so far. `tools/check-shanghai.mjs` was written fresh for this repo. If any starter kit code is borrowed later, it will be listed here with its copyright notice, and each borrowed snippet will carry a comment naming the source repo, author and license.
