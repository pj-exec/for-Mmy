A LITTLE SUNFLOWER FOR MMY

FILES
- index.html: page content and sections
- style.css: violet/sunflower theme, responsive layout and animations
- script.js: interactive letters, navigation, surprise modal and photo gallery

PREVIEW LOCALLY
1. Keep all three files in the same folder.
2. Double-click index.html to open it in your browser.
   For a local server, open a terminal in this folder and run:
   python -m http.server 5500
   Then visit http://localhost:5500

PERSONALIZE BEFORE SENDING
- In index.html, edit the letter text, reasons, and signature so they sound like you.
- In script.js, edit the messages inside the `messages` object.
- Add your photos using the Add a photo control while previewing the site. Those previews are saved only in that browser/device. For photos to appear to her too, place image files in an `images` folder and update the page to reference those image paths, or ask me to help you add them.
- The meeting date is intentionally omitted because it is not decided yet.

DEPLOY
Upload the folder to a GitHub repository and import it into Vercel, or deploy the folder using Vercel's static-site workflow. Once deployed, make a QR code using the final public URL and print it for the gift.

NOTE
This is a static website. It does not collect or send personal information. Google Fonts are loaded online; the page otherwise works without a backend.
