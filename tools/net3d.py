# Copies the web game's connection code (PeerJS, TURN, the backup relays, the Cloudflare rooms) out of index.html into net3d_link.js for
# Spirit Clash 3D, so there is one source for it. Run it again after changing that code in index.html:  python3 tools/net3d.py
import re, pathlib
R = pathlib.Path(__file__).resolve().parent.parent; s = (R/'index.html').read_text()
def part(a, b): i = s.index(a); return s[i:s.index(b, i)]
peer = re.search(r'<script>(\(\(\)=>\{function e\(e,t,n,r\)\{Object\.defineProperty.*?)</script>', s, re.S).group(1)
out = '// Generated from index.html by tools/net3d.py. Do not edit.\n' + peer + '\n' + part("const TURN_ENDPOINT = ", 'function netReset(){') + part('const RELAY_BROKERS = ', '// ── HOST ──').replace("'cursedclash/v1/'", "'spiritclash3d/v1/'")
assert 'spiritclash3d/v1/' in out and 'class ServerConn' in out and 'class MqttClient' in out
(R/'net3d_link.js').write_text(out)
