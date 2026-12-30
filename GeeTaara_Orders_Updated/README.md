# GEETAARA • Storefront and order guide

## Start the store and dashboard

Extract all files before use. The password lives separately in GeeTaara_Admin_Access.txt. Never publish the access file or commit it to Git.

### Windows preview
Install Node.js 24. Double-click Start-Windows.cmd, enter the supplied password and keep the window open. The launcher opens the admin page when ready. Open http://127.0.0.1:3000 for the shop and http://127.0.0.1:3000/admin for the dashboard. Use geeta and the same password. Stop with Ctrl+C. The launcher configures the local password at each start. Local data stays in %LOCALAPPDATA%\GeeTaaraStore, separate from live orders.

### Live store
Use a single Node.js 24 web service behind HTTPS. Keep the full project at the service root. No dependencies or compilation are needed. Start with node server.cjs. Use the service's assigned PORT. Mount a private persistent disk outside the public directory and configure these service environment variables before startup.

    HOST=0.0.0.0
    SHOP_ORIGIN=https://your-exact-store-domain.example
    DATA_DIR=/var/data
    ADMIN_PASSWORD=use-the-private-password-from-the-separate-file

Replace the example origin with the exact shop URL without a trailing slash or path. Redirect alternate domains to it. Replace /var/data with the mounted disk path if different. Use a long unique password and rotate by changing the host secret and restarting. Sessions expire after eight hours or restart. Use HTTPS only on the public site. Protect the host account with MFA. Use a private repository, encrypted storage, restricted database access, edge rate limiting and regular SQLite-consistent backups. Test restores. Establish a retention and deletion schedule for personal details and backups before taking orders.

### Working with orders
Open /admin on the same domain. Refresh to see new requests. Search by ID, customer or phone. Expand a row, update payment, fulfilment and courier tracking, then save. Confirm funds independently. Revenue is gross order value for Paid orders excluding Cancelled, with no deduction for costs. Refunded removes the whole sale. Changing the status does not transfer money or message the customer.

The server saves a request when the shopper chooses WhatsApp, email or configured automatic submission. A draft may be abandoned. Match the ID in your inbox before confirming. Copy-only, direct chat, offline and previous orders are outside the database. Reusing an unchanged ID avoids duplicate entries. Cancel unpaid requests manually.

### Quick guide for store updates

1. Sign in at /admin and open Stock. Expand Add a saree. Choose a clear vertical photo, enter the name, colour, fabric and price, then set blouse inclusion and a description. Publish once. The store assigns a unique product code. New sarees are initially in stock.
2. To correct an item, select Edit beside it, change the name, fabric, price, description or blouse details, and save. Check the shop in a refreshed tab. Changes persist on the server disk. Keep the same DATA_DIR across releases. Never overwrite a live database with a preview copy.
3. Set availability on each piece. In stock appears under Available stock. On request accepts enquiries and order requests. Sold out stops checkout. Confirm the information for older listings labelled unconfirmed.
4. Open Reviews & Instagram to choose six gallery products. Enter your Instagram username without @ to enable the profile link. The gallery uses shop photos and does not sync automatically.
5. Customers can share reviews through WhatsApp. Publish only authentic feedback with permission and a first name or approved alias. Unpublish to remove it. No test reviews are included.
6. Before publishing, check shipping.html, returns.html, terms.html and privacy.html. The proposed change-of-mind return window is seven days and the target to initiate approved refunds is seven business days. Confirm these commitments, your support contacts, business disclosures and retention practices with your adviser.

### Working with stock
Open Stock in /admin to edit the prices and blouse information for each code. Bundled defaults are listed below. Existing saved admin changes take priority over these defaults.

- GT-0015 · Black Soft Georgette Sequins Work Saree · ₹1,850
- GT-0016, GT-0025 and GT-0026 · Khadi Cotton, terracotta, olive and teal · ₹1,250 each
- GT-0017 to GT-0019 · Tissue Silk, wine, pink and mustard · ₹1,950 each
- GT-0020 · Deep Purple / Jamuni, Jimmy Choo · ₹1,950
- GT-0021 to GT-0024 · Soft Organza / Sheer Chiffon in four pastels · ₹1,650 each

The new prices are placeholders. Verify availability and blouse inclusion before launch. The folded photos represent Khadi Cotton sarees. Former blouse codes GT-0012 through GT-0014 are retired. The shade detail SVGs show individual regions of the supplied original photograph. Keep the SVGs with the other assets.

Under Stock, choose In stock, On request or Sold out. Use Add a saree to publish a new free-size listing with a photo, name, colour, fabric and price. Select JPEG, PNG or WebP. Uploads are converted to JPEG in the browser. Review your details before publishing. Change availability manually when stock changes. Quantities are not automatically reserved. Reload the storefront to see changes.

## Static preview only

Extract the entire archive before opening index.html. Keep the assets directory and all JS and CSS files together. The layout and product images work locally. WhatsApp, Instagram and email need internet access. No build or installation is needed for the static storefront.

For static hosting upload index.html, styles.css, catalog.js, script.js, orders.js, community.js, shipping.html, returns.html, privacy.html, terms.html, the font licenses and assets/ to the HTTPS web root. For Apache 2.4, .htaccess adds defensive headers when supported. On other hosts configure equivalent headers. Keep the private owner folder, server.cjs and this guide outside the public document root. Static hosting does not run the automatic API. The newsletter remains a demo.

## Orders and enquiries

1. Choose a size and add products to the bag. Change quantities in the bag.
2. Enter contact details, Indian shipping address and preferred speed. Email and notes are optional. Free pan-India shipping is retained. Confirm express/same-day, next-day or two-day service for the PIN code before promising delivery.
3. Review the request. Choose one submission route.
   - Open WhatsApp prepares a message to +91 82960 88056 with an order ID, item details, total, name, mobile, optional email, delivery address, delivery speed and notes. The buyer must tap Send. The link may remain in browser history. On shared devices use care. For unusually long drafts, paste the copied text in the chat. If clipboard permissions are unavailable, manually select and copy the displayed text.
   - No payment is processed. No payment QR has been configured. Confirm funds in your merchant account before treating any order as paid. Automatic payment confirmation requires a server-side payment provider integration verifying the order, INR amount, merchant and payment status.
   - Email uses the existing FormSubmit recipient Ekalavy002@gmail.com. Activate it first from your published domain with dummy details. This optional third-party route does not generate an automatic WhatsApp message. Verify delivery after activation.
   - With the optional server configured, Submit order request sends the complete request via the WhatsApp Business API. Acceptance does not prove delivery or payment. Check messages, verify details and confirm the order manually.
4. Customers can use Ask GEETAARA on WhatsApp on any product or the footer enquiry link. Their WhatsApp app sends enquiries directly to the owner when they tap Send.

## Optional legacy offline register, separate from the dashboard

Open owner/Order-Tracker.html locally, always in the same browser. Do not publish the owner folder. Paste the messages you actually receive, or just their GT- IDs, and click Record orders. This is a manual register. Opening WhatsApp cannot prove that a customer sent a message. The register ignores duplicate IDs, uses the date recorded in Indian time and lets you update the status. Received is the all-time count including cancelled requests. No customer addresses or names are stored by the tracker. Export a backup CSV regularly and import it when changing browsers or folders. No live inbox sync or historical orders are included.

Each order request carries a random identifier. The same unchanged checkout in the open page reuses its reference. Reloading or changing details can issue another ID. Compare repeated customer requests before dispatch.

## Optional automatic owner alerts

Run server.cjs with a maintained Node.js 24 runtime. It uses built-in modules only. Keep all files together on the server, outside any public static directory. Run node server.cjs under a process manager behind a TLS reverse proxy. Default listener is 127.0.0.1 port 3000. Set HOST and PORT if required by your platform. Proxy the storefront and /api/* on the same origin. Do not use an unrelated static origin.

Use a WhatsApp Business Platform sending number distinct from the receiving owner number. Obtain recipient consent, a phone number ID and a token with messaging permission. Request Meta approval for a positional template in your chosen locale. Example body with six variables, in order:

GEETAARA order {{1}}. Pieces and estimate: {{2}}. Requested delivery: {{3}}. Customer: {{4}}. Delivery address: {{5}}. Notes: {{6}}. Please check stock and confirm with the customer.

Set these as private environment variables in your host's secret manager, never in the client, ZIP, chat or public files:

- SHOP_ORIGIN — exact public HTTPS origin, without a trailing slash
- WA_TOKEN — server-side messaging token
- WA_PHONE_ID — numeric ID of sender, not a phone number
- WA_VERSION — supported Graph API version in vNN.N format
- WA_TEMPLATE — approved template name using the six positional fields above
- WA_LANGUAGE — approved language code, defaults to en_US

Restart and check /api/status. A true result means settings have been supplied. Test a dummy request and confirm actual receipt before launch. Long requests beyond the template budget may need the manual route. The same-origin API checks origin, content type, order shape, sizes, quantities and shipping choices, and recalculates totals from catalog.js. Limits are 20 lines, 20 per line and 12 KB per request. In-memory request limits and duplicate-reference protection reset on restart and are per process. Add shared rate limiting, spam protection and delivery monitoring before accepting public traffic. A proxy can share one source IP across visitors, so tune the edge limits accordingly.

## Before launch

Review catalog.js, actual photos, colour, fabric, prices and available sizes. The butterfly sarees are labelled rose-red and mint green, INR 1,500 each. White Chudidar is INR 1,500. Blushing Bloom retains INR 2,490. These prices and size options are provisional. The Salwar & Chudidar collection, Maroon Grace and Ivory Light cards use enhanced owner photographs. The lower white outfit was digitally extended. Verify likeness and garment details before publication. Previous editorial imagery remains. Remove unverified listings before selling. Publish only images you have rights to use.

Use HTTPS, secure hosting credentials with MFA, keep software patched, restrict access to order data, review the supplied privacy, fulfilment and returns terms, and verify orders against your catalogue. Do not rely on browser totals or screenshots as proof of payment. Set secure access and retention policies for messages and email. No system can guarantee immunity to compromise. No live order, WhatsApp, email or payment was sent during packaging.

## Public images

Quick View uses the same main photo as the product card. Upload only finished catalogue photos. Replace the old deployment with a clean copy and purge cached files. Keep your private data directory intact.
