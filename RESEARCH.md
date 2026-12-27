# How to browse the collection

A design can be useful for several different reasons. The catalog groups each site by its main purpose and industry, then describes its visual language, structure and behavior independently. Tags describe this collection, not every possible design.

## Research notes

- [Made in Webflow](https://webflow.com/made-in-webflow/popular) includes categories such as personal sites, commerce and software. The gallery separates what the site does from what it looks like.
- [Pentagram’s project archive](https://www.pentagram.com/work) allows searches across sectors and disciplines. The industry filter lets visitors compare different ways of presenting work in one field.
- [GOV.UK task patterns](https://design-system.service.gov.uk/patterns/) organize interfaces around things people need to accomplish. A goal is a visitor outcome. An interaction describes how the interface supports it.
- [IBM Carbon’s dashboards](https://www.carbondesignsystem.com/building-blocks/data-visualization/dashboards) distinguish monitoring and exploration. A visual chart alone says little about whether people can explore underlying records. Look at the task and detail views.
- [W3C’s modal dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) informed the preview and comparison controls. Check keyboard entry, exit and return focus whenever dialogs change.

These are design references. No remote assets load from these sites. Study-specific research links appear in each new manifest as plain URLs.

## Reading a manifest

- `collection` identifies a family of studies. `scope` distinguishes an original concept from a verified multi-view website. Counts come directly from the catalog.
- `purpose`, `industry`, `goal` and `audience` describe intended use. `visualLanguage` and `style` name the visual approach. `layout` describes the arrangement. `interaction` identifies the main control pattern.
- `density` describes how much content competes for attention on screen. Low emphasizes one item, medium combines several sections and high supports scanning many records or reading extended content.
- `motion` distinguishes static layouts, subtle transitions and more complex movement. `accessibility` records a practical consideration, not a certification.
- `desktopNotes` and `mobileNotes` explain responsive behavior. The gallery uses the desktop, mobile and interior image paths for lazy-loaded cards. A working preview loads on demand.
- `routes` is an ordered list of page labels and relative paths. The initial page is first. `interiorRoute` is a zero-based index identifying the interior screenshot. The gallery link for the second view of design 01 is `#design-01/2` when that view is available.
- Each full site has a local `verification.json` with routes checked at both widths, features, main task and test outcomes. Full websites are interactive demonstrations with local data. They do not provide production accounts, delivery, payments or backend services.

## Sector collections

These are practical browsing groups. The [U.S. Census NAICS overview](https://www.census.gov/naics/) shows how industries can be organized around economic activity, while [Made in Webflow](https://webflow.com/made-in-webflow/popular) mixes industry, purpose and format. Our groups are editorial and sometimes combine related industries. They have no official codes and do not claim exhaustive coverage.

General studies (01–100) have a separate group with five possible study collections. Dedicated sector names are drawn from `sectors.json`. Only groups with ten or more full sites appear as primary browse options. Counts on those options represent the whole group. Business type is a narrower searchable tag derived from the manifest industry. Its counts, like the other detail filters, respond to active choices. Future ranges add no options or totals until sites are included. The picker ranks prefixes first, tolerates a single typo in words of four or more characters and displays at most twelve matches per search.

To add a sector, append an object with a new nonoverlapping numeric ID range, a plain-language name and space-separated search terms. Keep ranges in ascending order. Never reassign an ID. Add a folder only for a reviewed design. Use two digits for 01–99 and ordinary decimal notation thereafter. Keep existing local URLs and screenshot names stable.

Before updating the catalog run `python thumbnails.py 101 102` with the actual changed IDs and ImageMagick installed. This creates small WebP derivatives for the grid and keeps screenshots intact. Run `node catalog.mjs --write`, `node check.mjs` and the browser checks in DESIGN.md. The viewer loads a single iframe on demand and the grid renders at most twelve cards at a time.

The construction and property group reuses a navigation and estimate system for different workflows, including pack rounding, home comparison, crew planning and report selection. Hospitality and food examples share the local planner and a smaller set of page structures. Their products, illustrations, calculation rules and visit scenarios vary. Sector totals count working sites, not distinct design systems or real businesses.

Search controls follow the [W3C editable combobox guidance](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/). Use arrow keys to move through suggestions, Enter to choose and Escape to dismiss.

The retail studies (141–160) include a room-fit diagram, pantry calculations, a refill calendar, an editable reading shelf and a bilingual neighborhood route. The professional studies (161–180) range from reconciling a ledger to pairing translated text, reviewing illustrations and resolving a stage schedule. All use fictional data. Local downloads in 161 and 170 contain only the visitor’s demo selections and sample records. The other task results stay on the page. The gallery shortlist is stored separately in the browser.

For new entries, compare the entry page, an interior and the completed task against work in the same sector and the nearest example outside it. Record how the visitor navigates, which choices change the result, how mistakes are corrected and what is produced. A shared technical component is acceptable when the page composition and task genuinely differ.
