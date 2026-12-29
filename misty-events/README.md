# Misty Events website

A ready-to-deploy website. There is nothing to install or build.

## Open it
1. Unzip, then in VS Code choose File > Open Folder and pick `misty-events`.
2. Install the "Live Server" extension, right-click `index.html`, choose "Open with Live Server".

## Before it goes live: edit `js/config.js`
- `whatsapp`: number with country code, digits only. Until this is filled, WhatsApp buttons ask the visitor to pick a contact.
- `phone`, `email`, `instagram`, `hours`: each one appears only when filled.
- `reviews`: add real customer reviews. The section is hidden while empty.
- `preview`: change to `false` when the owner approves. This removes the preview bar and lets Google list the site.

## Use real photos
Put photos in `images/` and change the `image` path for that occasion in `js/config.js`. Portrait photos, about 900 x 1100, work best.

## Deploy on Vercel
- With GitHub: push this folder, then in Vercel choose Add New > Project and import it. Framework preset "Other", leave build settings empty.
- Without GitHub: run `npx vercel` in the VS Code terminal in this folder.

After deploying, change `images/share.jpg` in the `og:image` line of `index.html` to the full address, for example `https://your-site.vercel.app/images/share.jpg`, so link previews show the picture on WhatsApp.

## Files
- `index.html`: page text
- `css/style.css`: design
- `js/config.js`: business details, colours, occasions
- `js/main.js`: buttons and WhatsApp messages
- `js/stage.js`: the 3D balloons
- `js/three.bundle.js`: Three.js library (MIT licence)

Fonts: Shrikhand and Anek Latin, both under the SIL Open Font License.
