# Accessibility

We want everyone to be able to read, use and contribute to what Open Kitty makes, including people who use assistive technology, a keyboard instead of a mouse, a small screen, high zoom or a slow connection. This statement sets out what we aim for, what we do, what we know is not yet right, and how to tell us about a barrier.

It covers the [organisation site](https://open-kitty.github.io/) and the project documentation sites under it, the documentation in our repositories, and the tools we make. Each project may add specifics of its own. GitHub's own interface, where our repositories and discussions live, is GitHub's responsibility; see [GitHub's accessibility statement](https://accessibility.github.com/).

## What we aim for

- Pages and documents that work with screen readers, keyboards, zoom and reflow, in light and dark themes.
- Meaningful structure: headings, lists and tables that carry meaning, and links that make sense out of context.
- Text alternatives for images that carry information, and plain language where we can manage it.
- Tools whose output and messages don't depend on colour alone, and command-line output that remains readable as plain text.

We use the [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), level AA, as our reference. **We don't claim conformance with WCAG or any other standard.** We have not had an audit, and automated checks find only some barriers.

## What we do

- The organisation site's continuous integration runs [axe](https://github.com/dequelabs/axe-core) on every published page, with axe's WCAG 2.0 and 2.1 A and AA rules and its WCAG 2.2 AA rules, in the light and dark themes, at a wide and a narrow viewport. It fails the build on any violation other than the known upstream finding listed below.
- The sites are built with [Doc Kitty](https://github.com/open-kitty/doc-kitty), which carries its own accessibility checks, so a fix there reaches each site once it updates to that release.
- On our sites, the comments block at the foot of a page loads nothing from GitHub or giscus until you ask for it.

## Known limitations

- The search button in the site header has a visible keyboard hint that axe reports as not matching the button's accessible name ("Search"). The markup comes from Starlight, the framework Doc Kitty builds on; it is tracked in [doc-kitty#567](https://github.com/open-kitty/doc-kitty/issues/567).
- The comments block, once loaded, is a third-party widget (giscus) inside a frame. Its accessibility depends on giscus and GitHub. You can always comment in the linked discussion on GitHub instead.
- Our checks are automated (axe in Chromium). We haven't yet tested with screen readers such as NVDA, JAWS or VoiceOver.
- Doc Kitty has open follow-ups that affect our sites: [landmark names](https://github.com/open-kitty/doc-kitty/issues/572) and [share-image text alternatives](https://github.com/open-kitty/doc-kitty/issues/566).
- The organisation site's check doesn't cover the project documentation sites, which rely on Doc Kitty's own tests and any checks of their own.
- Automated checks don't cover our repositories' Markdown as rendered on GitHub, or the tools' command-line output.

## Report a barrier

If something we make is hard or impossible for you to use, please tell us, even if you're not sure it's an accessibility problem.

- **In public:** open an issue in the repository concerned (for a page on the organisation site, [open-kitty.github.io](https://github.com/open-kitty/open-kitty.github.io/issues)), or start a discussion in the [community discussions](https://github.com/orgs/open-kitty/discussions).
- **In private:** if you'd rather not post in public, contact the organisation owner through the routes marked **Privately** in the Code of Conduct's [how to report](https://github.com/open-kitty/.github/blob/main/CODE_OF_CONDUCT.md#how-to-report), and say it's about accessibility.

Tell us the page or tool, what you were trying to do, what got in the way, and, if you're willing, what assistive technology or settings you use. You don't have to share anything about yourself that you'd rather not.

Open Kitty is a volunteer initiative. We don't promise response times, but we treat a barrier as a defect, not a feature request, and we'll tell you what we can do about it.
