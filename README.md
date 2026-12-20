# Deepika Kuruva Portfolio

The portfolio includes a Node.js contact backend. The page and API are served together.

## Run locally

Install Node.js 20 or newer, then run:

```sh
node server.cjs
```

Open http://localhost:3000 . The contact form saves submissions as one JSON object per line in `data/messages.jsonl`. Messages include the sender's name, email, subject, message, and receipt time. The server does not send email.

## Host online

GitHub Pages hosts static files and cannot run the Node.js server. Deploy this repository to a Node.js hosting service with `node server.cjs` as the start command. Set `PORT` if required by your host. Use a persistent disk and set `DATA_DIR` to its private directory so messages survive restarts and deployments. Open the URL provided by the host to use the working form.

The GitHub Pages version remains a static preview. It reports that the contact service is unavailable until the site is served by the Node.js backend. Read submissions from `messages.jsonl` on the host. Keep this file private and remove messages when they are no longer needed.
```
