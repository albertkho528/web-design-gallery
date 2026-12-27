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
