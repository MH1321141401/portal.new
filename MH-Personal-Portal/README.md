# MH Personal Portal 1.0
A private, static personal organizer in the MH MATRIX design.

**Features:** dashboard, tasks, notes, projects, resources, goals, quick add, global search, JSON backup, settings.
**Technology:** HTML, CSS, vanilla JavaScript, LocalStorage, Lucide icons. Classic scripts, so it also runs from a double-click.

## Structure
index.html; assets/css/style.css; assets/js: app (registry), components (forms, dialogs), store, backup, router (lists, search), modules/ (one per screen).

## Run
Open index.html in a browser.

## Deploy on GitHub Pages
1. Create a repository and upload the CONTENTS of this folder, so index.html is at the top.
2. Settings > Pages > Deploy from a branch > main, / (root) > Save.

## Backup
Settings > Export Data downloads a JSON file. Settings > Import Data validates it, then asks before replacing everything.

## Storage limits
Data stays in one browser (usually about 5 MB). Clearing site data deletes it, so export often. It is not encrypted. The website, the double-clicked file and each device keep separate data; move it with export/import. Never commit backups to GitHub.

## Add a module
Create assets/js/modules/name.js, call App.register({id,title,icon,one,fields}) and add its script tag before router.js. Note: older backups lack the new list and would be rejected, so also handle that in Store.check.
