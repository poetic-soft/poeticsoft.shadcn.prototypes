#!/bin/bash
# Sirve apps/index.html, apps/{a…m}, apps/tokens y apps/assets
# Uso: sudo bash /home/penpot/prototipo/scripts/configure-caddy.sh
set -euo pipefail

if [[ ${EUID} -ne 0 ]]; then
  echo "Run as root: sudo bash $0" >&2
  exit 1
fi

caddy_file=/etc/caddy/Caddyfile
backup="${caddy_file}.bak.$(date +%Y%m%d%H%M%S)"
cp -a "$caddy_file" "$backup"
echo "Backup: $backup"

python3 << 'PY'
from pathlib import Path
import re

path = Path("/etc/caddy/Caddyfile")
text = path.read_text()

ROOT = "/home/penpot/prototipo/apps"
APPS = {k: f"{ROOT}/{k}" for k in "abcdefghijklm"}
TOKENS = f"{ROOT}/tokens"
ASSETS = f"{ROOT}/assets"

redirs = "\n".join(
    f"\tredir /prototipo/{k} /prototipo/{k}/ 308" for k in "abcdefghijklm"
) + "\n\tredir /prototipo/tokens /prototipo/tokens/ 308\n\tredir /prototipo/assets /prototipo/assets/ 308"

handles = "\n\n".join(
    f"""\thandle_path /prototipo/{k}/* {{
\t\troot * {APPS[k]}
\t\ttry_files {{path}} /index.html
\t\tfile_server
\t}}"""
    for k in "abcdefghijklm"
)

block = f"""penpot.poeticsoft.com {{
	encode gzip
	request_body {{
		max_size 350MB
	}}

{redirs}

	handle_path /prototipo/tokens/* {{
		root * {TOKENS}
		file_server
	}}

	handle_path /prototipo/assets/* {{
		root * {ASSETS}
		file_server
	}}

{handles}

	redir /prototipo /prototipo/ 308

	@prototipo-index path /prototipo/ /prototipo/index.html
	handle @prototipo-index {{
		root * {ROOT}
		rewrite * /index.html
		file_server
	}}

	handle {{
		reverse_proxy 127.0.0.1:9001
	}}
}}"""

pattern = re.compile(
    r"penpot\.poeticsoft\.com\s*\{.*?^\}",
    re.MULTILINE | re.DOTALL,
)
if not pattern.search(text):
    raise SystemExit("penpot.poeticsoft.com block not found")

text = pattern.sub(block.rstrip(), text, count=1)
path.write_text(text if text.endswith("\n") else text + "\n")
print("Caddyfile updated:")
print(f"  /prototipo/ → {ROOT}/index.html")
print(f"  /prototipo/tokens → {TOKENS}")
print(f"  /prototipo/assets → {ASSETS}")
for k in "abcdefghijklm":
    print(f"  /prototipo/{k} → {APPS[k]}")
PY

caddy validate --config "$caddy_file"
systemctl reload caddy
echo "OK"
