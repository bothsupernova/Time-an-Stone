# Thyme and Stone Thai Spa — launch checklist

The five static HTML files run without a build. Serve the repository with `python3 -m http.server 8000`. The website is a design preview. Do not publish as a verified spa listing yet.

- Verify the three proposed treatments in index.html and services.html, or replace them. Remove the preview notices only after approval. In js/main.js set treatments by key (thai, oil, herbal), each with rates as an array of [duration, price with currency] pairs and an optional bookingUrl. Add approved options and conditions directly to each treatment row. The original #thai, #aromatherapy and #compress URLs remain available.
- Set bookingUrl to the real calendar. Until then the buttons lead to an availability notice. Confirm service-specific destinations, opening status, and the booking flow on mobile and desktop before launch.
- Replace all three development concepts in spa-packages.html with approved permanent packages, descriptions, inclusions, durations and prices. Set packageUrls in js/main.js using keys signature, together and renew. Verify booking destinations before removing preview labels. Keep temporary offers on specials.html.
- Supply verified hours, phone, email and social URLs in js/main.js. Keep the address on all five pages in sync with the homepage map and directions. Supply any applicable legal pages and footer links.
- Replace generated illustrative images with approved photos of the premises, people and treatments. Update image alternatives, responsive variants and the gallery disclosure. Approve brand story and service copy.
- No signature packages, offers, staff bios or reviews have been verified. Keep them off the live site until approved. Replace the editorial feature and specials empty states when genuine details, dates, rates, conditions and booking destinations are available. Use only permissioned reviews and approved staff profiles.
