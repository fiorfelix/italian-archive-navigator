# Self-hosting the MCP server (Docker + Cloudflare Tunnel)

Runs the public MCP server on your own machine without opening any port: a `cloudflared`
container connects out to Cloudflare, and Cloudflare sends `archives-mcp.fiorfelix.com` traffic
through that connection. The server container has no internet access and no published port.

## Files

- `../../Dockerfile`: builds the server and downloads the official open data into the image
  (as `npm run refresh-data` does), then keeps only what runs.
- `compose.yaml`: the server (`navigator`) and the tunnel (`tunnel`), both read-only, without
  Linux capabilities, with memory and CPU limits.
- `tunnel.env` (you create it; never committed): `TUNNEL_TOKEN=<token from the Cloudflare
dashboard>`, readable only by its owner (`chmod 600 tunnel.env`).

## Run

```sh
docker compose build --pull        # about 5 minutes: downloads ISTAT and IndicePA data
docker compose up -d
docker compose ps                  # navigator should become "healthy"
```

## Update (code and data)

`update.sh` pulls `main`; when there are new commits it rebuilds and restarts. On Sundays (or with
`--force`) it rebuilds from scratch, which downloads fresh official data, and recreates both
containers, which also clears their logs, so logs are kept at most about a week. If a build
fails, the running containers stay as they are.

Run it daily with a systemd user timer:

```sh
mkdir -p ~/.config/systemd/user
cp archive-navigator-update.service archive-navigator-update.timer ~/.config/systemd/user/
systemctl --user daemon-reload
systemctl --user enable --now archive-navigator-update.timer
sudo loginctl enable-linger "$USER"     # once: keeps user timers running while logged out
```

Check: `systemctl --user list-timers` and `journalctl --user -u archive-navigator-update`.

## Tunnel settings (Cloudflare dashboard, Zero Trust, Networks, Tunnels)

Public hostname `archives-mcp.fiorfelix.com` to service `http://navigator:8788`. A test hostname
can point to the same service with the origin setting "HTTP Host Header" set to
`archives-mcp.fiorfelix.com`, because the server answers only for its public name.
