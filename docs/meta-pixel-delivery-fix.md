# Browser Pixel delivery investigation — 2 December 2026

Status: browser fix implemented and locally verified; production release
authorised by the owner on 2 December 2026. Zappush remains the server sender,
as requested. Website-owned CAPI stays disabled. The account/vendor checks
below remain outstanding independently of releasing the browser loader fix.

## Confirmed website defects

`ConsentGatedTags` creates an inert `fbq` queue before loading external scripts.
The previous loader returned immediately whenever `window.fbq` existed. This
meant that the normal install sequence never requested `fbevents.js`, although
events were being accepted into its inert queue and marked as emitted.

The replacement loader preserves that queue, initialises pixel
`39186114291032857` before replay, and requests the library independently of
whether the queue already exists. Repeated grants neither reload the library
nor initialise the pixel again. Withdrawal explicitly revokes Meta consent;
removing an inline script alone cannot unload an already executed SDK.

`PixelTracker` also advanced its route markers when an event was rejected due
to consent/readiness, and never retried those effects after consent changed.
It now subscribes to local decisions, external consent events and cookie-only
changes, and advances Meta route markers only after the call is accepted.
Checkout and verified-purchase effects are retried after a late grant too.

Product-name/custom-data filters, order verification, persistent purchase dedup,
the configured consent default and the Zappush SDK integration are unchanged.

## What the Zappush inspection established

The installed public tracker was inspected in an isolated browser with all
ingestion requests intercepted. No test events were sent to live analytics.

- A synthetic `/299plan` visit already includes the actual website URL in the
  SDK event's `context.document.location`. The application does not replace it
  with `dtps.store/`.
- The SDK generates a top-level `event_id`. Supplying `metadata.event_id` does
  **not** replace it: those are two different fields with different values.
- The current documented `track(name, metadata)` API does not document an
  event-ID override or return an event ID. We have not established a supported
  way to coordinate its ID with our independent browser Pixel.
- Meta's account-side forwarding output and this store's Zappush privacy/URL
  settings have **not** been inspected. Homepage-only output may be a configured
  privacy transformation; it is not evidence that the website supplied only
  the homepage. Do not disable privacy controls blindly on a health website.

Sources: [Zappush SDK](https://www.zappush.com/docs/reference/sdk),
[Zappush script configuration](https://www.zappush.com/docs/reference/scripts).

## Remaining account/vendor work before claiming the complete fix

1. Confirm the Zappush Meta destination uses pixel `39186114291032857`.
2. Review this store's source-domain/URL and privacy settings. If exact URL
   reporting is permitted and intended, preserve the actual event page rather
   than substituting a homepage. Never forward order-query identifiers, health
   answers or product names as a shortcut.
3. Obtain Zappush's supported shared-event-ID integration, or let the vendor own
   both delivery legs. Do not add another independent CAPI sender or assume a
   metadata property or `transaction_id` provides event-ID deduplication.
4. Verify browser and server events in Meta Test Events using the same event
   name and event ID. A queued browser call is not proof of Meta acceptance.

Meta's documented requirement is matching browser `eventID` and server
`event_id`, as well as the event name:
[deduplication reference](https://developers.facebook.com/documentation/ads-commerce/conversions-api/deduplicate-pixel-and-server-events).
Restoring browser conversions without coordinating Zappush's IDs can produce
duplicate conversions. The browser loader fix alone is therefore not evidence
of verified end-to-end production delivery or deduplication.

## Verification performed

- Full suite: 127 passed; one opt-in live-database test skipped.
- Production build, TypeScript, focused ESLint and diff checks passed. Focused
  ESLint retains two pre-existing `no-explicit-any` warnings in purchase parsing.
- Added install-order, buffered-event, duplicate-loader, failed-load, late-grant,
  navigation, blocked-readiness and revocation regression coverage.
- Chrome exercised real Next.js navigation, cart/checkout, a mocked verified
  purchase and refresh dedup, denial/late grant/withdrawal, product-name
  filtering and a blocked library. Tracking transport and purchase data were
  mocked; no order, charge or analytics conversion was created.
- Separately loaded the real public Meta SDK: it initialised the correct pixel
  and processed the two queued initial events. Its BotBlocking configuration
  suppresses automated-browser transmission; this is not an Events Manager
  acceptance test and was not bypassed.
