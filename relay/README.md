# Aisle Rush relay

Passes messages between players in an online Aisle Rush room. Runs free on Cloudflare Workers + Durable Objects.

Deploy (needs Node.js and a free Cloudflare account):

    cd relay
    npx wrangler login
    npx wrangler deploy

Wrangler prints a URL like `https://aisle-rush-relay.<your-subdomain>.workers.dev`.
Put it in `aisle-rush/index.html` as the `RELAY` constant, using `wss://` instead of `https://`.
