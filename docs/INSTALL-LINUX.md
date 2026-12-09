# Installing Bitwig Control Deck on Linux

A step-by-step guide for Linux. No coding required — you only run one script in a terminal. The same steps work with `npm run setup` if you prefer.

## 1. Requirements

| What | Minimum |
|---|---|
| Linux | any desktop distribution with a systemd user session (default on GNOME, KDE, XFCE, etc.) |
| Bitwig Studio | 6.x (Controller API 18) |
| Node.js | 20 or newer (LTS recommended) |

Check your Node version in a terminal:

```sh
node --version    # must print v20.x or newer
```

### Install Node.js (if needed)

Pick your distribution:

```sh
# Debian / Ubuntu
sudo apt install nodejs npm          # or use NodeSource for a newer LTS

# Fedora
sudo dnf install nodejs npm

# Arch / Manjaro
sudo pacman -S nodejs npm

# openSUSE
sudo zypper install nodejs npm
```

Or download the LTS installer from [nodejs.org](https://nodejs.org) and run it with default options. Afterwards, open a **new** terminal so the `node` command is on your PATH.

## 2. Download Control Deck

1. Open [github.com/AHNTDEV/bitwig-control-deck-linux](https://github.com/AHNTDEV/bitwig-control-deck-linux) and click the green **Code → Download ZIP**.
2. Unzip the archive and move the folder somewhere permanent — your home folder works well, e.g. `~/bitwig-control-deck-linux`.
3. **Do not leave it in `~/Downloads`** — setup pins the background services to the folder's location and will ask you to move it.

## 3. Run the installer

Open a terminal, go to the folder, and run the installer:

```sh
cd ~/bitwig-control-deck-linux
chmod +x install-control-deck.sh     # only needed once
./install-control-deck.sh
```

The installer runs `npm run setup`, which:

1. installs the dependencies and builds the dashboard (first run takes a few minutes),
2. generates a per-install secret at `data/bridge-token` (never committed, never shared),
3. installs the controller script with the secret stamped in to `~/Bitwig Studio/Controller Scripts/Control Deck/`,
4. writes and starts two systemd user services (`com.controldeck.api`, `com.controldeck.dashboard`) that run at login,
5. opens the connection guide in your browser (`http://127.0.0.1:50703/connect`).

> The MIDI auto-detect helper is macOS-only and is skipped on Linux with a notice. That is expected — on Linux you add the controller manually once (next step). The bridge itself communicates over local UDP, so nothing else changes.

The installer is safe to re-run at any time, e.g. after moving the folder or pulling updates.

## 4. Enable the controller in Bitwig

1. Open Bitwig → Dashboard (Bitwig logo, top center) → **Settings → Controllers**.
2. Click **+ Add Controller**, choose vendor **Control Deck**, then **Control Deck Bridge**, and click **Add**.
3. Leave the MIDI ports unassigned — the bridge uses local UDP port 50701, not MIDI, for control data.
4. Make sure the entry's power button is on. You'll see the **"Control Deck Bridge online"** popup, and the script console logs `Control Deck Bridge <version> listening on UDP 50701`.

If the controller is not listed at all, check Settings → **Locations** → "My Controller Scripts" — it should point at `~/Bitwig Studio/Controller Scripts` (the default on Linux).

## 5. Connect your agent

Open [http://127.0.0.1:50703/connect](http://127.0.0.1:50703/connect) — it shows copy-paste snippets with your real install path for Claude Code, Codex, Cursor, and every other MCP client. For Claude Code, for example:

```sh
claude mcp add bitwig -- node ~/bitwig-control-deck-linux/src/index.mjs
```

## 6. Verify everything works

- Open the dashboard at [http://127.0.0.1:50703](http://127.0.0.1:50703) — the Deck page should flip to "Bitwig is linked." once Bitwig is open with the controller enabled.
- Check the background services:

```sh
systemctl --user status com.controldeck.api com.controldeck.dashboard
```

- Logs: `journalctl --user -u com.controldeck.api -e` (and `.dashboard`).

## Troubleshooting

| Symptom | Fix |
|---|---|
| `permission denied` when running the installer | `chmod +x install-control-deck.sh`, then run `./install-control-deck.sh` again |
| `node: command not found` | Install Node.js 20+ (step 1) and open a new terminal |
| Services not running after reboot | `systemctl --user enable --now com.controldeck.api com.controldeck.dashboard`, or re-run `./install-control-deck.sh` |
| "waiting for Bitwig" on the dashboard | Bitwig must be open with "Control Deck Bridge" enabled (step 4); after re-running setup, restart Bitwig so it reloads the controller |
| Wrong-secret timeouts | Re-run `./install-control-deck.sh` (re-stamps the secret), then restart Bitwig |
| Plug-in list empty or stale | `npm run index:plugins` in the install folder (scans `~/.vst3`, `/usr/lib/vst3`, `/usr/local/lib/vst3`, `~/.clap`, `/usr/lib/clap`, `/usr/local/lib/clap`, `~/.vst`, `/usr/lib/vst`, `/usr/local/lib/vst`) |

## Uninstalling

```sh
systemctl --user disable --now com.controldeck.api com.controldeck.dashboard
rm ~/.config/systemd/user/com.controldeck.*.service
systemctl --user daemon-reload
rm -rf ~/"Bitwig Studio"/"Controller Scripts"/"Control Deck"
rm -rf ~/bitwig-control-deck-linux          # the install folder
# and remove the server from your agent, e.g.: claude mcp remove bitwig
```

## Security notes

- Everything binds to `127.0.0.1` only (UDP 50701 bridge, TCP 50702 status API, TCP 50703 dashboard). Nothing is exposed to the network.
- Every bridge request carries the per-install secret from `data/bridge-token`; the controller refuses to run without it.

Full reference: [HELP.md](../HELP.md) · Porting notes: [PORTING.md](../PORTING.md)
