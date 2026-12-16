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

Social preview cards for the ecosystem repositories, one family with a shared frame, the shield and the org's typefaces, and an emblem drawn from each repository's role.

| Folder | Card |
| --- | --- |
| `repositories/wayfinder/` | Compass rose with cat ears: architectural direction |
| `repositories/spec-kitty/` | Mission board with lanes over branching worktrees: coordinated agent work |
| `repositories/spec-kitty-charter/` | Built-in, org and project layers resolving into a charter seal: governance in context |
| `repositories/open-packs/` | Stacked pack crates with their names: reusable ways of working |
| `repositories/spec-kitty-events/` | Numbered event envelopes reduced into a state snapshot: the record of what happened |
| `repositories/doc-kitty/` | Open book sending out sitemap, RSS, llms.txt and an agent API: published knowledge |

Each folder holds `card.svg` (the source) and `<repository>-social-preview.png` (1280 × 640, under 1 MB, for the repository's social preview setting). To rebuild them from the repository root:

```bash
node assets/repositories/build.mjs      # renders card.svg and the PNG with Playwright Chromium
python3 assets/repositories/compress.py  # quantises the PNGs with Pillow
```
