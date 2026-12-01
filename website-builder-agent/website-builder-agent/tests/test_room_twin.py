from pathlib import Path
import re

D = Path(__file__).resolve().parents[1] / "assets/sales_demo/room_twin"
SRC = (D / "twin.js").read_text()


def test_exports_and_scrub_api():
    assert "export" in SRC and "mountTwin" in SRC and "STAGES" in SRC
    assert re.search(r"jump\s*[:(]", SRC)


def test_no_network_or_remote_assets():
    assert not re.search(r"https?://(?!www\.w3\.org)", SRC)
    assert "fetch(" not in SRC


def test_demolition_precedes_build_and_ends_inside_timeline():
    m = re.search(r"dT = span\(T, ([\d.]+), ([\d.]+)\), bT = span\(T, ([\d.]+), ([\d.]+)\)", SRC)
    assert m, "timeline spans not found"
    d0, d1, b0, b1 = map(float, m.groups())
    assert 0 <= d0 < d1 <= b0 < b1 <= 1


def test_reduced_motion_supported_and_bundle_present():
    assert "reduce" in SRC
    assert (D / "twin.min.js").stat().st_size > 100_000


def test_photo_twin_endpoints_and_timeline():
    src = (D / "ptwin.js").read_text()
    assert "mountTwin" in src and "uRefVP" in src
    import re
    wins = [tuple(map(float, m)) for m in re.findall(r"t: \[([\d.]+), ([\d.]+)\]", src)]
    assert wins and all(0 <= a < b <= 1 for a, b in wins)
    assert (D / "cutout_masks.py").exists() and (D / "build_cutouts.py").exists()
