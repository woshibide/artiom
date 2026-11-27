# Artiom Iacob portfolio

Run `composer start` from the project root.
Open the [portfolio](http://127.0.0.1:8093) or the [Kirby Panel](http://127.0.0.1:8093/panel).
Set `PORT` to choose another loopback port.
Stop the foreground server with Ctrl+C.

## Local setup

Use Composer, Node.js with npm, and PHP 8.2 through 8.5 with Kirby's required extensions.
The launcher discovers a compatible PHP executable and installs missing PHP and JavaScript dependencies from lockfiles.
Set `PHP_BINARY` to select another compatible PHP executable.
The public document root is `www/`.

The local administrator login is in `.local/panel.json`.
The limited local editor login is in `.local/editor.json`.
To provision a fresh checkout, create the private `.local/` directory with mode 700, put the chosen administrator email on one line in `.local/account-email`, and run `composer start`.
Existing accounts keep their passwords.
Change your password under Your account > Settings in Panel.
Password recovery on a server without email transport requires a trusted administrator or shell access.

## Editing projects

1. Open **Projects** in Panel and choose **Add**.
2. Enter the title and create the draft.
3. In **Page builder**, add rows, choose column widths and arrange headings, text, images or galleries.
   These rows compose the main project page in reading order.
   Media rows snap to the viewport center and expand for taller content.
   The numbered bottom control jumps between populated rows.
4. Fill in **Information bar** with the description, discipline, role and year.
   Under **Homepage**, optionally choose which photos appear first.
   The contact sheet includes every project upload and published builder image once, including gallery and remote images.
   The first thumbnail opens the project from the top.
   Other thumbnails link to their matching content when present.
5. Save changes and switch the project from **Draft** to **Public** to list it on the homepage.
   Drag project cards on the dashboard to reorder the archive.

The three initial projects, their dates, copy and generated images are sample content.
Replace them with Artiom Iacob's work in Panel.

Under **Site details**, edit the artist statement, public contact email and services shown in the homepage bar.

## Verification

Run `composer check` for source validation.
Run `npm test` against a running local site with the three sample projects.
Tests use Playwright Chromium, system Chromium on macOS, or the executable selected with `CHROMIUM`.
Run `npx playwright install chromium` if needed.

| Capability | Status |
| --- | --- |
| Contact sheet, expandable information bar and builder-driven project pages | Verified locally |
| Vue page transitions, history, native links and mobile layout | Verified locally |
| Kirby layout editing, image uploads, publishing and local accounts | Verified locally |

Kirby 5.6.4 manages content and Panel accounts.
Vue's self-hosted runtime enhances navigation with a keyed transition and requires no visitor account or cookies.
Playwright runs during development.
