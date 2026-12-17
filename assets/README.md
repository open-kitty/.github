# Open Kitty artwork

| File | Size | Use |
| --- | --- | --- |
| `card/open-kitty-organisation-card-v3.webp` | 1280 × 640 | Card shown at the top of the organisation README and profile |
| `card/open-kitty-organisation-card-v3.png` | 1280 × 640, under 1 MB | Repository social preview image |
| `card/open-kitty-organisation-card-v3.svg` | vector | Editable master of the card |
| `shield/open-kitty-shield.svg` | 614 × 674 viewBox | Editable vector master of the shield |
| `shield/open-kitty-avatar-1024.png` | 1024 × 1024 | Organisation avatar, framed for circular crops |
| `shield/open-kitty-shield-banner.png` | 2186 × 2400 | High-resolution transparent shield for repository banners |
| `shield/open-kitty-insignia-128.png`, `-64.png` | 128 and 64 px | Small insignia, shown without circular masking |

The shield is the everyday mark of affiliation; the full coat of arms on the card is the ceremonial emblem. Use the shield alongside a repository's own artwork rather than making every repository look alike. Don't stretch or recolour it.

Shield alt text: Gold-edged purple heraldic shield bearing a cream-coloured, bespectacled smiling cat and nineteen five-pointed gold stars.

The shield is a hand-drawn vector reconstruction of the approved ceremonial crest, simplified for scalable use. The original kitty logo is part of our lineage and retained with permission.

## Repository cards

Social preview cards for the ecosystem repositories, one family with the organisation card and the banners: the heritage kitty (drawn from the shield's own vector paths) at work on the repository's role in a warm purple-and-gold scene, and the shield, name and tagline on the right.

| Folder | Scene |
| --- | --- |
| `repositories/wayfinder/` | The Wayfinder banner (`assets/wayfinder-banner.png` in open-kitty/wayfinder), letterboxed to 1280 × 640; a finished image, not built by the script |
| `repositories/spec-kitty/` | At a desk in a brass observatory, with specs on a blueprint mat and little robots carrying work cards |
| `repositories/spec-kitty-charter/` | In a library, stamping a stack of three charter scrolls beside a red wax seal |
| `repositories/open-packs/` | In a storeroom, offering a pack tied with a gold bow, before shelves of labelled pack crates |
| `repositories/spec-kitty-events/` | Writing numbered entries in a ledger by candlelight, under a brass wall clock |
| `repositories/doc-kitty/` | Reading an open book by an ivy-framed window while llms.txt, rss.xml and sitemap pages fly out |

Each other folder holds `card.svg` (the source) and `<repository>-social-preview.png` (1280 × 640, under 1 MB, for the repository's social preview setting). To rebuild them from the repository root:

```bash
node assets/repositories/build.mjs       # renders card.svg and the PNG with Playwright Chromium
python3 assets/repositories/compress.py  # recompresses the PNGs and checks the 1 MB limit
```

## Repository README banners

One banner per ecosystem repository, for the top of its README: 1600 × 400 (4:1), lossless PNG, each under 1 MB. They are adapted from the approved Purple Paws repository social previews. The illustrations are reframed, not stretched or regenerated, and the title, shield and tagline are recomposed for a shallow header. Wayfinder keeps its compass art and affiliation overlay.

| File | Title and tagline |
| --- | --- |
| `repositories/spec-kitty/spec-kitty-readme-banner.png` | Spec Kitty. From intent to implementation. |
| `repositories/spec-kitty-charter/spec-kitty-charter-readme-banner.png` | Charter. Shared principles. Contextual guidance. |
| `repositories/open-packs/open-packs-readme-banner.png` | Open Packs. Reusable knowledge. Shared craftsmanship. |
| `repositories/spec-kitty-events/spec-kitty-events-readme-banner.png` | Events. A trustworthy record of what happened. |
| `repositories/doc-kitty/doc-kitty-readme-banner.png` | Doc Kitty. Make knowledge discoverable. |
| `repositories/wayfinder/wayfinder-readme-banner.png` | Wayfinder. A compass for architectural evolution. |

Each repository keeps its own copy (`.github/assets/readme-banner.png`; in spec-kitty `docs/assets/readme-banner.png`, as that repository ignores `.github/`) and shows it at the top of its README. The copies here are the reference set. The editable SVG masters embed the full-resolution artwork, about 3 MB each, and are not kept in this repository.
