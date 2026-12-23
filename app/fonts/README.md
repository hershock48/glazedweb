# Fonts

The studio site's two typefaces, as files, loaded by `lib/fonts.js`.

| File | Face | Holds |
|---|---|---|
| `bricolage-grotesque-latin.woff2` | Bricolage Grotesque | Weights 200 to 800 and the optical size axis, latin subset |
| `hanken-grotesk-latin.woff2` | Hanken Grotesk | Weights 100 to 900, latin subset |

Both came from Google Fonts on 2026-12-23, as the latin subset files that
`next/font/google` fetched during a build. They are kept here so a build needs
no internet.

Both are licensed under the SIL Open Font License 1.1
(https://openfontlicense.org), which allows using, bundling and redistributing
them, including on a commercial site.

- Bricolage Grotesque: The Bricolage Grotesque Project Authors, https://github.com/ateliertriay/bricolage
- Hanken Grotesk: The Hanken Grotesk Project Authors, https://github.com/marcologous/hanken-grotesk

To add a language outside the latin subset, add that subset's file here and to
the `src` list in `lib/fonts.js`. Do not swap these for `next/font/google`: that
puts a download back into every build.
