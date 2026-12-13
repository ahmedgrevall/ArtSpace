# ArtSpace visual comparison

The reference is the [Nordiska museet English homepage](https://www.nordiskamuseet.se/en/). The live page and the separately supplied saved HTML were inspected as references; no original code or media is included in the implementation.

| Sequence | Observed reference | ArtSpace implementation |
|---|---|---|
| Initial viewport | Deep wine background, centred stacked mark, outlined booking action on the left, search/menu on right | Fixed three-part masthead, original ArtSpace mark, programme and visit links |
| Opening hero | Small lobed window, then a large expansion pinned to the screen; backdrop disappears into full frame | Independently drawn aperture with a scroll-linked CSS mask, sticky stage and reversible travel |
| End of hero | Full-frame film darkens; white two-line title comes up inside line masks | Scroll-linked two-line reveal and increasing overlay opacity |
| Welcome | Large continuous text passes over the central image; letters change colour at the image edges | Two aligned and synchronised marquee tracks, clipped to the image and its exterior; pause control |
| Below the fold | Visit info, event and guide rows, exhibition tiles, upcoming feature, visitor/explore sections, footer | Equivalent order, layouts and contrast with functioning ArtSpace links; existing routes remain in place |
| Accessibility | Motion controls present on hero and marquee | Keyboard-operable pause, menu dialog, Escape, focus states, skip link, and reduced-motion layout |

Differences include the film and photography, ArtSpace wording, typeface and logo, links and visitor information, the mouse cursor, and approximated interpolation between sampled scroll positions. Ordinary browser scrolling is retained so keyboard and scrollbar navigation work. No exact visual equivalence is claimed.

## Typography

The reference styles identify Mabry Pro for the hero and Domaine Text for body prose. The public repository ships Hanken Grotesk and Newsreader as open-license alternatives, not as the original or exact faces. The hero uses a medium weight, uppercase lettering, looser tracking and proportionate line-height informed by the reference, with a mobile size adjusted for the longer ArtSpace title. Any commercial replacements need a licence for the intended site and a deployment method that does not redistribute the font files through this public repository.
