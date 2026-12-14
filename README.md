# Paperframe · Web2PDF

Build A4 documents as React components, preview pages side by side, and export a PDF in the browser. The examples include a fictional résumé and a two-page field report.

## Local development

Use Node.js 24 and pnpm 11.20.0.

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm dev
```

Open [the document library](http://127.0.0.1:3050/). Choose a document and use **Download PDF** for a rasterized export or **Print** for the browser print dialog.

## Add a document

Edit `lib/documents.tsx`. Give each document a unique URL-safe ID and each page its own render function. Use the components in `components/documents/DocumentPrimitives.tsx` to keep spacing consistent. Each page has a fixed height. Check the bottom of each exported page for clipped text.

## Verify and deploy

```sh
pnpm audit
pnpm typecheck
pnpm build
```

Serve only `out/` at the root of a static host with directory index support. Check both sample links after a hard refresh. The downloads should contain one and two A4 pages respectively.

## Privacy and security

Every document in the library becomes public in the generated site. Include only fictional or publication-approved content. Keep private source documents, screenshots and credentials outside this repository. Removing a link from the library does not erase earlier commits or deployed copies.

The viewer accepts trusted source components only. PDF generation runs locally in the browser. There is no upload endpoint, runtime document editor, analytics integration or shared writable storage. Review contributions before executing them, including changes to build scripts and dependencies.

Before publishing changes, inspect staged files, run a secret scanner against the full Git history and the exported site, and repeat the dependency audit.
