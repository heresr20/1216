# Project-wide instructions

## Project layout
- Keep the main entry page at the project root as `index.html`.
- Put every other HTML page in `html/`.
- Put all CSS files in `css/` and all JavaScript files in `js/`.
- Keep asset files in a clearly named `assets/` subfolder (such as `assets/images/`) when needed. Do not duplicate HTML, CSS, or JavaScript in other locations.
- Use relative paths that work both on local static hosting and Vercel. From pages inside `html/`, account for the parent directory when referencing root-level assets and shared CSS/JS.
- Keep filenames lowercase and use kebab-case. Keep page structure, styles, and behavior in their respective files instead of embedding large CSS or JavaScript blocks in HTML.

## Responsive and accessible UI
- Build every page mobile-first and make it usable on phones, tablets, and desktop screens.
- Use flexible layouts, responsive images, and appropriate breakpoints; avoid fixed widths that cause horizontal scrolling.
- Use semantic HTML, keyboard-accessible controls, visible focus states, associated form labels, and meaningful alternative text.
- Show clear loading, empty, success, and error states for interactive and data-driven screens.

## Booking product defaults
- Treat this as a general appointment/booking service until the product owner specifies an industry. Keep service/resource names configurable rather than hard-coding an industry.
- A booking must identify the customer, service, provider or resource when applicable, start/end time, status, and price/currency when applicable.
- Prevent double booking with a server-authoritative availability check and a transaction or equivalent atomic write. Do not rely only on client-side checks.
- Store timestamps consistently in UTC (ISO 8601); display them in the user's local timezone and make the booking timezone clear.
- Define cancellation/rescheduling rules and booking status transitions. Record status changes and administrative actions for traceability.
- Never store card numbers, security codes, passwords, or other payment credentials in the database. Use a payment provider if payment collection is added.

## Firebase Realtime Database
- Use Firebase Realtime Database as the application data store. Keep the Firebase web configuration in environment variables or a non-secret public config file; document that web config is not an authorization boundary.
- Provide a checked-in `.env.example` for required variable names and exclude real `.env*` files, service account keys, and credentials from Git.
- Define and document the Realtime Database JSON schema, indexes, validation, and security rules before relying on production data.
- Deny access by default in database rules. Enforce authentication, ownership, role checks, field validation, and least privilege in rules; client-side role checks alone are not security.
- Admin privileges must be granted through a trusted process (for example, Firebase custom claims set by a trusted environment), never by allowing a user to write their own role.
- Keep privileged Admin SDK operations in trusted server-side functions. Never ship service account credentials to the browser.
- Test rules with Firebase Emulator Suite where practical. Do not weaken production rules just to make local development work.

## Implementation and handoff
- Before adding dependencies or build tooling, inspect the existing project and prefer the simplest setup that supports the requested deployment.
- Keep local development instructions, required environment variables, Firebase setup, and deployment steps in the project documentation.
- Verify relative links, responsive behavior, authentication/authorization paths, and booking conflict handling before calling an integration complete.
- Do not commit, push, or deploy until Firebase integration and security rules have been verified. Publish to GitHub first, then configure and deploy through Vercel, as requested.
- Keep generated files and secrets out of version control; include a `.gitignore` appropriate to the chosen tooling.

## Canonical product requirements
- `PRD.md` is the source of truth for navigation, screens, data entities, member/admin flows, and dashboard requirements. Update it when product scope changes.
