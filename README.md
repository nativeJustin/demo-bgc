# demo-bgc

A mock background check provider page for partner demos. An Onboarded form embeds it in an iframe from a YAML content field, so the demo needs no platform code and no Checkr or Yardstik account. Nothing is sent or stored; the page prefills obviously fake candidate data.

- `public/`: the static site, served by a Cloudflare Worker with static assets (`wrangler.jsonc`).
- `form/demo-background-check.form.yaml`: the form template (replace `PARTNER_NAME`). `form/syncrux.form.yaml` is the version deployed to Syncrux Sandbox.
  The form. The employee page embeds the site and asks the candidate to confirm completion; the employer page shows a sample report and an adjudication decision.

## URL parameters

| Parameter | Example | Default |
| --- | --- | --- |
| `partner` | `Acme%20Logistics` | Your employer |
| `logo` | `https://…/logo.png` | Partner's initial |
| `color` | `0f766e` (hex, no `#`) | `2f5bea` |
| `vendor` | `Acme%20Screening` | Demo Background Check |
| `first`, `last` | `Jordan`, `Sample` | Jordan Sample |

## Use

1. Deploy: `npx wrangler deploy` (serves `public/` at https://bgc-demo.onboarded.solutions on the Onboarded Solutions account)
2. In the YAML, replace `PARTNER_NAME` with the URL-encoded partner name.
3. Import the YAML in the partner's account and run the flow as the employee, then the employer.

Local preview: `python3 -m http.server 8788 --directory public`
