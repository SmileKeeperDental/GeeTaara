# GeeTaara • Storefront and order guide

## Preview and publish

Extract the entire archive before opening index.html. Keep the assets directory and all JS and CSS files together. The layout and product images work locally. Google Fonts, WhatsApp and email need internet access. No build or installation is needed for the static storefront.

For static hosting upload index.html, styles.css, catalog.js, script.js, orders.js and assets/ to the HTTPS web root. For Apache 2.4, .htaccess adds defensive headers when supported. On other hosts configure equivalent headers. Keep the private owner folder, server.cjs and this guide outside the public document root. Static hosting does not run the automatic API. The newsletter remains a demo.

## Orders and enquiries

1. Choose a size and add products to the bag. Change quantities in the bag.
2. Enter contact details, Indian shipping address and preferred speed. Email and notes are optional. Free pan-India shipping is retained. Confirm express/same-day, next-day or two-day service for the PIN code before promising delivery.
3. Review the request. Choose one submission route.
   - Open WhatsApp prepares a message to +91 82960 88056 with an order ID, item details, total, name, mobile, optional email, delivery address, delivery speed and notes. The buyer must tap Send. The link may remain in browser history. On shared devices use care. For unusually long drafts, paste the copied text in the chat. If clipboard permissions are unavailable, manually select and copy the displayed text.
   - No payment is processed. No payment QR has been configured. Confirm funds in your merchant account before treating any order as paid. Automatic payment confirmation requires a server-side payment provider integration verifying the order, INR amount, merchant and payment status.
   - Email uses the existing FormSubmit recipient Ekalavy002@gmail.com. Activate it first from your published domain with dummy details. This optional third-party route does not generate an automatic WhatsApp message. Verify delivery after activation.
   - With the optional server configured, Submit order request sends the complete request via the WhatsApp Business API. Acceptance does not prove delivery or payment. There is no order database. Check messages, verify details and confirm the order manually.
4. Customers can use Ask Geeta on WhatsApp on any product or the footer enquiry link. Their WhatsApp app sends enquiries directly to the owner when they tap Send.

## Private count of received orders

Open owner/Order-Tracker.html locally, always in the same browser. Do not publish the owner folder. Paste the messages you actually receive, or just their GT- IDs, and click Record orders. This is a manual register. Opening WhatsApp cannot prove that a customer sent a message. The register ignores duplicate IDs, uses the date recorded in Indian time and lets you update the status. Received is the all-time count including cancelled requests. No customer addresses or names are stored by the tracker. Export a backup CSV regularly and import it when changing browsers or folders. No live inbox sync or historical orders are included.

Each order request carries a random identifier. The same unchanged checkout in the open page reuses its reference. Reloading or changing details can issue another ID. Compare repeated customer requests before dispatch.

## Optional automatic owner alerts

Run server.cjs with a maintained Node.js 24 runtime. It uses built-in modules only. Keep all files together on the server, outside any public static directory. Run node server.cjs under a process manager behind a TLS reverse proxy. Default listener is 127.0.0.1 port 3000. Set HOST and PORT if required by your platform. Proxy the storefront and /api/* on the same origin. Do not use an unrelated static origin.

Use a WhatsApp Business Platform sending number distinct from the receiving owner number. Obtain recipient consent, a phone number ID and a token with messaging permission. Request Meta approval for a positional template in your chosen locale. Example body with six variables, in order:

GeeTaara order {{1}}. Pieces and estimate: {{2}}. Requested delivery: {{3}}. Customer: {{4}}. Delivery address: {{5}}. Notes: {{6}}. Please check stock and confirm with the customer.

Set these as private environment variables in your host's secret manager, never in the client, ZIP, chat or public files:

- SHOP_ORIGIN — exact public HTTPS origin, without a trailing slash
- WA_TOKEN — server-side messaging token
- WA_PHONE_ID — numeric ID of sender, not a phone number
- WA_VERSION — supported Graph API version in vNN.N format
- WA_TEMPLATE — approved template name using the six positional fields above
- WA_LANGUAGE — approved language code, defaults to en_US

Restart and check /api/status. A true result means settings have been supplied. Test a dummy request and confirm actual receipt before launch. Long requests beyond the template budget may need the manual route. The same-origin API checks origin, content type, order shape, sizes, quantities and shipping choices, and recalculates totals from catalog.js. Limits are 20 lines, 20 per line and 12 KB per request. In-memory request limits and duplicate-reference protection reset on restart and are per process. Add shared rate limiting, spam protection and delivery monitoring before accepting public traffic. A proxy can share one source IP across visitors, so tune the edge limits accordingly.

## Before launch

Review catalog.js, actual photos, colour, fabric, prices and available sizes. The butterfly sarees are labelled rose-red and mint green, INR 1,500 each. The three Petal blouses are INR 699 each, blouse only. White Chudidar is INR 1,500. Blushing Bloom retains INR 2,490. These prices and size options are provisional. The enhanced Blushing Bloom card has both original views in Quick View. The Salwar & Chudidar collection, Maroon Grace and Ivory Light cards use enhanced owner photographs. The original product photos remain in Quick View. The lower white outfit was digitally extended. Verify likeness and garment details before publication. Previous editorial imagery and the two older festive samples remain. Remove unverified listings before selling. Publish only images you have rights to use.

Use HTTPS, secure hosting credentials with MFA, keep software patched, restrict access to order data, publish privacy, fulfilment and returns terms, and verify orders against your catalogue. Do not rely on browser totals or screenshots as proof of payment. Set secure access and retention policies for messages and email. No system can guarantee immunity to compromise. No live order, WhatsApp, email or payment was sent during packaging.
