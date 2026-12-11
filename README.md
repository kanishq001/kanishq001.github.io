# NOVA — GA4 & Google Tag Manager practice store

A responsive, static ecommerce demo made with HTML, CSS, and vanilla JavaScript. It is designed for GitHub Pages and does not need a backend, build step, database, or payment gateway.

## Files

- `index.html` — homepage with featured products and a demo newsletter form
- `product.html` — eight-product catalogue with search, category filter, sorting, and product detail views
- `cart.html` — persistent cart, quantity controls, remove action, delivery form, and simulated checkout
- `thankyou.html` — confirmation screen and a one-time `purchase` event
- `styles.css` — shared responsive styling
- `app.js` — product data, cart logic, and `dataLayer` event tracking

## 1. Add your GTM container

1. Create a web container in [Google Tag Manager](https://tagmanager.google.com/).
2. In **each of the four HTML files**, replace both occurrences of `GTM-XXXXXXX` with your container ID (one in the script snippet and one in the `noscript` iframe).
3. Publish the site to GitHub Pages, then open the live GitHub Pages URL.
4. In GTM, create a **Google tag** using your GA4 Measurement ID and fire it on **Initialization – All Pages**.
5. Leave the Google tag's automatic page-view measurement enabled. It will send the normal `page_view` event on each page load. The site's `demo_page_context` event is only a useful debugging/context event; do not map it to another GA4 `page_view` tag or you may double-count page views.

The GTM snippet is a placeholder until you add your real container ID. The code does not contain a GA4 Measurement ID; connect GA4 through your GTM Google tag.

## 2. Events you can practice

| User action | `dataLayer` event | Useful parameters |
|---|---|---|
| Load any page | `page_view` (Google tag automatic) | `page_location`, `page_title`, `page_referrer` |
| Page context pushed by this demo | `demo_page_context` | `page_title`, `page_path`, `page_location` |
| Click a link or button | `ui_click` | `click_text`, `click_id`, `click_classes`, `click_url`, `page_path` |
| Scroll down the page | `scroll_depth` | `percent_scrolled`, `page_path` |
| View homepage/product catalogue | `view_item_list` | `item_list_id`, `item_list_name`, `currency`, `items` |
| Choose a product from a list | `select_item` | `item_list_name`, `items` |
| Open a product detail URL | `view_item` | `currency`, `value`, `items` |
| Add product to cart | `add_to_cart` | `currency`, `value`, `items` |
| Remove product / decrease quantity | `remove_from_cart` | `currency`, `value`, `items` |
| Open the cart | `view_cart` | `currency`, `value`, `items` |
| Submit demo checkout | `begin_checkout` | `currency`, `value`, `items` |
| Reach thank-you page after checkout | `purchase` | `transaction_id`, `currency`, `value`, `shipping`, `tax`, `items` |
| Apply a category/search/sort filter | `product_filter` / `search` | `selected_category`, `search_term`, `sort_by`, `result_count` |
| Submit the demo newsletter form | `newsletter_signup_demo` | `form_name` |

GA4 ecommerce event payloads use an `ecommerce` object and Google's recommended event names. `value` is the item subtotal; shipping is sent separately. The purchase event includes a unique demo transaction ID and is guarded against repeat firing when the thank-you page is refreshed in the same browser tab.

## 3. Suggested GTM practice setup

Start with Preview mode in GTM and connect to your deployed site. Use Tag Assistant to watch the dataLayer as you browse.

### A. Page views

- Create a Google tag with your GA4 Measurement ID.
- Trigger: **Initialization – All Pages**.
- Keep automatic page views enabled. Do not also create a second custom-event page-view tag for `demo_page_context`.

### B. Generic clicks

- Built-in variables to enable: **Click Element**, **Click Classes**, **Click ID**, **Click Text**, **Click URL**, and **Page Path**.
- Trigger option 1: use GTM's built-in **All Elements** or **Just Links** click trigger.
- Trigger option 2: create a **Custom Event** trigger named `ui_click` to use the explicit event pushed by this demo.
- Send it to GA4 with a GA4 Event tag named `ui_click`, mapping the click fields from the data layer.
- Use one method per GA4 event; don't send the same click twice using both methods.

### C. Scroll depth

- GTM native method: create a **Scroll Depth** trigger for vertical percentages `25, 50, 75, 90`.
- Demo dataLayer method: create a **Custom Event** trigger named `scroll_depth`; map `percent_scrolled` and `page_path` to a GA4 Event tag also named `scroll_depth`.
- Choose either the native trigger or the demo event for a given GA4 event. If both are connected to GA4, you'll get duplicate scroll events.

### D. Ecommerce events

For each event below, create a **Custom Event** trigger using the exact event name and a GA4 Event tag using the same event name:

`view_item_list`, `select_item`, `view_item`, `add_to_cart`, `remove_from_cart`, `view_cart`, `begin_checkout`, `purchase`.

Create Version 2 Data Layer Variables for the ecommerce fields you want to send. Typical variable names and paths:

| GTM variable name | Data Layer Variable Name |
|---|---|
| `DLV - ecommerce.currency` | `ecommerce.currency` |
| `DLV - ecommerce.value` | `ecommerce.value` |
| `DLV - ecommerce.items` | `ecommerce.items` |
| `DLV - ecommerce.transaction_id` | `ecommerce.transaction_id` |
| `DLV - ecommerce.shipping` | `ecommerce.shipping` |
| `DLV - ecommerce.tax` | `ecommerce.tax` |
| `DLV - ecommerce.item_list_name` | `ecommerce.item_list_name` |

Map the available variables to the GA4 Event tag's event parameters. For `purchase`, make sure `transaction_id`, `currency`, `value`, and `items` are passed. Use the event's own ecommerce object, not stale values from a previous event. This demo clears `ecommerce` before pushing each ecommerce event.

### E. Custom interaction events

Create Custom Event triggers for `product_filter`, `search`, and `newsletter_signup_demo` if you want to explore custom GA4 events and event parameters. Do not send the newsletter email address; the demo intentionally excludes personal form values from analytics events.

## 4. Test a complete journey

1. Open the homepage and check the automatic `page_view`.
2. Scroll down and confirm `scroll_depth` at 25%, 50%, 75%, and 90% in the dataLayer.
3. Click **Shop the collection** and inspect the generic `ui_click` event.
4. On the catalogue, search for a product, change category, and change sort order.
5. Open a product detail page (for example `product.html?id=NOVA-001`).
6. Add one or more products to the cart.
7. Open the cart, change quantity, and remove an item.
8. Complete the demo delivery form and submit **Place demo order**.
9. On `thankyou.html`, verify the `purchase` event and its `transaction_id`, `value`, `currency`, `shipping`, and `items`.
10. Refresh the thank-you page. The purchase event should not fire again in the same tab for that transaction.

For GA4 debugging, use [DebugView](https://support.google.com/analytics/answer/7201382) and Realtime reports after your tags are configured. Events can take time to appear in standard reports.

## 5. Publish on GitHub Pages

1. Create a GitHub repository, for example `nova-ga4-demo`.
2. Upload all seven project files to the repository root (not inside an extra nested folder unless you configure Pages for that folder).
3. Open **Settings → Pages**.
4. Under Build and deployment, choose **Deploy from a branch**, select your main branch and `/ (root)`, then save.
5. Open the published URL after GitHub Pages finishes deploying.

Because this project is plain HTML/CSS/JS, there is no `npm install` or build command.

## Notes

- The cart is stored in `localStorage`; the pending order and purchase duplicate guard use `sessionStorage`.
- The checkout is a simulation. Never enter real payment details or personal information.
- INR is used as the demo currency.
- The page-view event is sent by the Google tag in GTM. The explicit `demo_page_context` event is not a GA4 page view.
- Avoid connecting both demo `scroll_depth` events and GTM's native scroll-depth trigger to the same GA4 event unless you intentionally want both measurement paths.
- This is a learning project, not a production ecommerce implementation.

## Useful official documentation

- [GA4 ecommerce measurement](https://developers.google.com/analytics/devguides/collection/ga4/ecommerce)
- [GA4 recommended events](https://developers.google.com/analytics/devguides/collection/ga4/reference/events)
- [GTM click trigger](https://support.google.com/tagmanager/answer/7679320)
- [GTM scroll depth trigger](https://support.google.com/tagmanager/answer/7679218)
