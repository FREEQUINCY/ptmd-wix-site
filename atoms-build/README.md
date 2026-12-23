# Prime Time Mobile Detailing — GitHub Pages mirror

This is a static, GitHub Pages-ready mirror of the public Atoms build for Prime Time Mobile Detailing.

## What this moves off our servers

- HTML shell
- compiled JavaScript bundle
- compiled CSS bundle
- reachable Prime Time image assets
- route fallback through `404.html`

## What remains external

- booking and quote destinations on the existing Prime Time/Wix/Urable services
- phone, SMS, and email links
- the Atoms plugin script currently referenced by the original build
- several remote background videos

Those are intentionally not silently replaced. They need a separate verification pass before removal or mirroring.

## Publish

Create or use a GitHub Pages repository and publish this directory as the site root. Root hosting or a custom domain is preferred because the delivered bundle uses root-relative asset paths. After GitHub Pages is live, use the resulting URL in Wix Website Address or HTML Embed components.

Example:

```text
https://YOUR-USER.github.io/YOUR-REPO/services
```

## Wix page pattern

Keep the header separate. Put the header in one Wix global section, then embed one route per Wix page. Set the Wix component height from the actual route in Preview; do not assume one fixed height works for every page.

For contact and quote flows, prefer a native Wix Form connected to Wix Automations for email notifications. Keep direct `tel:`, `sms:`, and `mailto:` actions for visitor-initiated contact.
