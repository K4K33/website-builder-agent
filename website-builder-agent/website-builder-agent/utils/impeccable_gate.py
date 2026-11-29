"""Impeccable's design-defect detector as a build gate (offline, vendored bundle).

BLOCKING findings go into the QA issue list, so the builder's repair loop must fix them. Every other finding is
recorded as a review flag so the owner's feedback loop can turn repeated ones into builder rules.
"""
from pathlib import Path

BUNDLE = Path(__file__).resolve().parents[1] / "vendor" / "impeccable" / "detect-antipatterns-browser.js"

# Safe default: a type not listed is advisory. Contrast also has its own gate; duplicates are harmless.
BLOCKING = {"low-contrast", "skipped-heading", "unbalanced-heading"}

SCAN_SCRIPT = """async () => {
  const out = await window.impeccableScan();
  return out.map(o => ({tag: o.el.tagName || '', cls: String(o.el.className && o.el.className.baseVal === undefined ? o.el.className : '').split(' ')[0],
                        findings: o.findings.map(f => ({type: String(f.type), detail: String(f.detail).slice(0, 200)}))}));
}"""


def split_findings(scan, where=""):
    """scan = SCAN_SCRIPT result. Returns (blocking issue strings, advisory flag dicts), one entry per distinct finding."""
    issues, flags, seen = [], [], set()
    for item in scan or []:
        target = (item.get("tag", "").lower() or "page") + ("." + item["cls"] if item.get("cls") else "")
        for f in item.get("findings", []):
            key = (f["type"], f["detail"])
            if key in seen:
                continue
            seen.add(key)
            text = f"impeccable {f['type']} on {target}: {f['detail']}"
            if f["type"] in BLOCKING:
                issues.append(f"{where}: {text}" if where else text)
            else:
                flags.append({"category": "impeccable", "type": f["type"], "viewport": where, "note": text})
    return issues, flags


REVEAL_SCRIPT = """async () => { const h = document.documentElement.scrollHeight;
for (let y = 0; y < h; y += 300) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); }
await new Promise(r => setTimeout(r, 600)); window.scrollTo(0, 0); }"""


def run_scan(page):
    """Inject the vendored detector into a loaded Playwright page; [] if it cannot run (never fails a build)."""
    try:
        # Reveal scroll-triggered text first; unrevealed text reads as false low contrast.
        page.evaluate(REVEAL_SCRIPT)
        page.add_script_tag(path=str(BUNDLE))
        page.wait_for_timeout(800)
        return page.evaluate(SCAN_SCRIPT)
    except Exception:
        return []
