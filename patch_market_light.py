# One-off patch: daylight shells for Watch / Lightning / Golden + home alignment
from pathlib import Path

path = Path(__file__).resolve().parent / "lightshop.html"
text = path.read_text(encoding="utf-8")


def replace_between(text: str, start: str, end: str, fn) -> str:
    i = text.find(start)
    if i < 0:
        raise SystemExit(f"start not found: {start[:60]}")
    j = text.find(end, i + len(start))
    if j < 0:
        raise SystemExit(f"end not found after start: {end[:60]}")
    old_mid = text[i + len(start) : j]
    new_mid = fn(old_mid)
    return text[: i + len(start)] + new_mid + text[j:]


def patch_watch(css: str) -> str:
    css = css.replace("#2c2826", "#f7f5f0")
    css = css.replace("#322e2b", "#fafaf8")
    css = css.replace("#35302d", "#ffffff")
    css = css.replace(
        "background:linear-gradient(90deg,#4a3f3d,#332e2c 55%,#252220)",
        "background:linear-gradient(90deg,#ebe7df,#f7f5f0 55%,#ffffff)",
    )
    css = css.replace(
        "box-shadow:0 10px 24px rgba(28,24,22,0.35), inset 0 1px 0 rgba(255,255,255,0.06);",
        "box-shadow:0 4px 18px rgba(28,27,26,0.07), inset 0 1px 0 #fff;",
    )
    css = css.replace("#211e1c", "#f7f5f0")
    css = css.replace(
        ".wt-player { position:relative; display:flex; align-items:center; justify-content:center; background:#f7f5f0;",
        ".wt-player { position:relative; display:flex; align-items:center; justify-content:center; background:#f0ebe3;",
    )
    css = css.replace(
        ".wt-live-video { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; background:#f7f5f0;",
        ".wt-live-video { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; background:#f0ebe3;",
    )
    css = css.replace(
        ".wt-cat-pill { display:inline-flex; align-items:center; gap:6px; background:rgba(255,255,255,0.12); border:1px solid rgba(255,180,180,0.4); color:#fff; padding:8px 15px; border-radius:99px; font-size:12px; font-weight:700; font-family:'DM Sans',sans-serif; cursor:pointer; transition:all .15s; flex-shrink:0; box-shadow:0 2px 10px rgba(0,0,0,0.25); }",
        ".wt-cat-pill { display:inline-flex; align-items:center; gap:6px; background:#ffffff; border:1px solid #e8e4dc; color:#1c1b1a; padding:8px 15px; border-radius:99px; font-size:12px; font-weight:700; font-family:'DM Sans',sans-serif; cursor:pointer; transition:all .15s; flex-shrink:0; box-shadow:0 2px 8px rgba(28,27,26,0.05); }",
    )
    css = css.replace(
        ".wt-cat-pill:hover { background:rgba(232,93,76,0.12); color:#fff; border-color:rgba(255,80,80,0.4); }",
        ".wt-cat-pill:hover { background:#fff5f3; color:#1c1b1a; border-color:#E85D4C; }",
    )
    css = css.replace(
        ".wt-cat-pill .wt-cat-count { font-size:10px; background:rgba(0,0,0,0.3); color:#fff; padding:1px 6px; border-radius:99px; font-weight:700; }",
        ".wt-cat-pill .wt-cat-count { font-size:10px; background:#f0ebe3; color:#5c5a57; padding:1px 6px; border-radius:99px; font-weight:700; }",
    )
    css = css.replace(
        ".wt-search { flex:1; display:flex; align-items:center; gap:8px; max-width:620px; background:rgba(255,255,255,0.08); border:1px solid rgba(255,180,180,0.26); border-radius:999px; padding:5px 6px 5px 12px; }",
        ".wt-search { flex:1; display:flex; align-items:center; gap:8px; max-width:620px; background:#fafaf8; border:1px solid #e8e4dc; border-radius:999px; padding:5px 6px 5px 12px; }",
    )
    css = css.replace(
        ".wt-search input { flex:1; min-width:0; background:transparent; border:none; outline:none; color:#fff; font-family:'DM Sans',sans-serif; font-size:13px; }",
        ".wt-search input { flex:1; min-width:0; background:transparent; border:none; outline:none; color:#1c1b1a; font-family:'DM Sans',sans-serif; font-size:13px; }",
    )
    css = css.replace(
        ".wt-search input::placeholder { color:rgba(255,210,210,0.5); }",
        ".wt-search input::placeholder { color:#9a9690; }",
    )
    css = css.replace(
        ".wt-search-row { display:flex; align-items:center; gap:10px; padding:10px 20px; background:#ffffff; border-bottom:1px solid rgba(232,93,76,0.18); }",
        ".wt-search-row { display:flex; align-items:center; gap:10px; padding:10px 20px; background:#ffffff; border-bottom:1px solid #e8e4dc; }",
    )
    css = css.replace(
        ".wt-search-note { font-size:11px; color:rgba(255,180,180,0.58); white-space:nowrap; }",
        ".wt-search-note { font-size:11px; color:#5c5a57; white-space:nowrap; }",
    )
    css = css.replace(
        ".wt-host-info-name { font-family:'Syne',sans-serif; font-weight:700; font-size:15px; color:#fff; }",
        ".wt-host-info-name { font-family:'Syne',sans-serif; font-weight:700; font-size:15px; color:#1c1b1a; }",
    )
    css = css.replace(
        ".wt-host-info-viewers { font-size:12px; color:rgba(255,190,190,0.8); margin-top:1px; }",
        ".wt-host-info-viewers { font-size:12px; color:#5c5a57; margin-top:1px; }",
    )
    css = css.replace(
        ".wt-product-bar { position:absolute; bottom:70px; left:20px; right:20px; background:rgba(0,0,0,0.85); border:1px solid rgba(255,80,80,0.25); border-radius:10px; padding:12px 14px; display:flex; align-items:center; gap:12px; z-index:2; }",
        ".wt-product-bar { position:absolute; bottom:70px; left:20px; right:20px; background:#ffffff; border:1px solid #e8e4dc; box-shadow:0 12px 32px rgba(28,27,26,0.12); border-radius:10px; padding:12px 14px; display:flex; align-items:center; gap:12px; z-index:2; }",
    )
    css = css.replace(
        ".wt-prod-name { font-size:14px; font-weight:600; color:#fff; }",
        ".wt-prod-name { font-size:14px; font-weight:600; color:#1c1b1a; }",
    )
    css = css.replace(
        ".wt-sale-mode { display:inline-flex; align-items:center; margin-top:5px; border:1px solid rgba(255,255,255,0.14); background:rgba(255,255,255,0.08); color:rgba(255,220,220,0.78); border-radius:99px; padding:3px 8px; font-size:10px; font-weight:800; letter-spacing:0.04em; text-transform:uppercase; }",
        ".wt-sale-mode { display:inline-flex; align-items:center; margin-top:5px; border:1px solid #e8e4dc; background:#fafaf8; color:#5c5a57; border-radius:99px; padding:3px 8px; font-size:10px; font-weight:800; letter-spacing:0.04em; text-transform:uppercase; }",
    )
    css = css.replace(
        ".wt-bid-panel { position:absolute; left:20px; right:20px; bottom:142px; z-index:2; background:rgba(8,0,0,0.88); border:1px solid rgba(255,180,180,0.24); border-radius:12px; padding:11px 13px; display:flex; align-items:center; gap:12px; backdrop-filter:blur(8px); }",
        ".wt-bid-panel { position:absolute; left:20px; right:20px; bottom:142px; z-index:2; background:#ffffff; border:1px solid #e8e4dc; box-shadow:0 10px 36px rgba(28,27,26,0.12); border-radius:12px; padding:11px 13px; display:flex; align-items:center; gap:12px; backdrop-filter:blur(8px); }",
    )
    css = css.replace(
        ".wt-bid-title { font-size:13px; font-weight:800; color:#fff; margin-top:2px; }",
        ".wt-bid-title { font-size:13px; font-weight:800; color:#1c1b1a; margin-top:2px; }",
    )
    css = css.replace(
        ".wt-bid-meta { font-size:11px; color:rgba(255,210,210,0.68); margin-top:2px; }",
        ".wt-bid-meta { font-size:11px; color:#5c5a57; margin-top:2px; }",
    )
    css = css.replace(
        ".wt-bid-end { border:1px solid rgba(255,255,255,0.18); background:rgba(255,255,255,0.1); color:#fff; }",
        ".wt-bid-end { border:1px solid #e8e4dc; background:#fafaf8; color:#1c1b1a; }",
    )
    css = css.replace(
        ".wt-nav-btn { background:rgba(255,255,255,0.12); border:1px solid rgba(255,255,255,0.18); color:#fff; padding:7px 20px; border-radius:99px; font-size:12px; font-family:'DM Sans',sans-serif; cursor:pointer; transition:background .15s; backdrop-filter:blur(6px); }",
        ".wt-nav-btn { background:#ffffff; border:1px solid #e8e4dc; color:#1c1b1a; padding:7px 20px; border-radius:99px; font-size:12px; font-family:'DM Sans',sans-serif; cursor:pointer; transition:background .15s; backdrop-filter:blur(6px); }",
    )
    css = css.replace(
        ".wt-nav-btn:hover { background:rgba(255,255,255,0.22); }",
        ".wt-nav-btn:hover { background:#fafaf8; }",
    )
    css = css.replace(
        ".wt-side-col { background:#fafaf8; border-left:1px solid rgba(232,93,76,0.12); display:flex; flex-direction:column; min-height:0; }",
        ".wt-side-col { background:#fafaf8; border-left:1px solid #e8e4dc; display:flex; flex-direction:column; min-height:0; }",
    )
    css = css.replace(
        ".wt-side-tabs { display:flex; align-items:center; gap:4px; padding:8px 10px; border-bottom:1px solid rgba(255,40,40,0.1); flex-shrink:0; background:#f7f5f0;",
        ".wt-side-tabs { display:flex; align-items:center; gap:4px; padding:8px 10px; border-bottom:1px solid #e8e4dc; flex-shrink:0; background:#ffffff;",
    )
    css = css.replace(
        ".wt-side-tab { flex:0 0 auto; background:rgba(255,255,255,0.04); border:1px solid rgba(255,80,80,0.15); color:rgba(255,220,220,0.7); font-family:'DM Sans',sans-serif; font-size:11.5px; font-weight:700; padding:6px 12px; border-radius:99px; cursor:pointer; transition:all .12s; }",
        ".wt-side-tab { flex:0 0 auto; background:#fafaf8; border:1px solid #e8e4dc; color:#5c5a57; font-family:'DM Sans',sans-serif; font-size:11.5px; font-weight:700; padding:6px 12px; border-radius:99px; cursor:pointer; transition:all .12s; }",
    )
    css = css.replace(
        ".wt-side-tab:hover { background:rgba(232,93,76,0.12); color:#fff; border-color:rgba(255,80,80,0.35); }",
        ".wt-side-tab:hover { background:#fff5f3; color:#1c1b1a; border-color:#E85D4C; }",
    )
    css = css.replace(
        ".wt-creators-head { padding:10px 16px 8px; display:flex; align-items:center; justify-content:space-between; position:sticky; top:0; background:#fafaf8; }",
        ".wt-creators-head { padding:10px 16px 8px; display:flex; align-items:center; justify-content:space-between; position:sticky; top:0; background:#fafaf8; border-bottom:1px solid #e8e4dc; }",
    )
    css = css.replace(
        ".wt-creators-title { font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:0.08em; color:rgba(255,120,120,0.5); }",
        ".wt-creators-title { font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:0.08em; color:#8a8884; }",
    )
    css = css.replace(
        ".wt-cr-row { display:flex; align-items:center; gap:10px; padding:8px 14px; cursor:pointer; transition:background .12s; border-bottom:1px solid rgba(255,30,30,0.06); }",
        ".wt-cr-row { display:flex; align-items:center; gap:10px; padding:8px 14px; cursor:pointer; transition:background .12s; border-bottom:1px solid #e8e4dc; }",
    )
    css = css.replace(
        ".wt-cr-row:hover { background:rgba(255,255,255,0.04); }",
        ".wt-cr-row:hover { background:rgba(28,27,26,0.04); }",
    )
    css = css.replace(
        ".wt-cr-name { font-size:13px; font-weight:600; color:rgba(255,255,255,0.85); }",
        ".wt-cr-name { font-size:13px; font-weight:600; color:#1c1b1a; }",
    )
    css = css.replace(
        ".wt-cr-meta { font-size:11px; color:rgba(255,120,120,0.55); margin-top:1px; display:flex; align-items:center; gap:4px; }",
        ".wt-cr-meta { font-size:11px; color:#5c5a57; margin-top:1px; display:flex; align-items:center; gap:4px; }",
    )
    css = css.replace(
        ".wt-cr-viewers { font-size:10px; color:rgba(255,120,120,0.55); margin-left:auto; flex-shrink:0; cursor:pointer; }",
        ".wt-cr-viewers { font-size:10px; color:#5c5a57; margin-left:auto; flex-shrink:0; cursor:pointer; }",
    )
    css = css.replace(
        ".wt-cr-follow { flex-shrink:0; font-size:10px; padding:4px 10px; border-radius:99px; border:1px solid rgba(255,120,120,0.45); background:rgba(255,255,255,0.08); color:#fff; cursor:pointer; font-family:'DM Sans',sans-serif; font-weight:700; margin-right:6px; }",
        ".wt-cr-follow { flex-shrink:0; font-size:10px; padding:4px 10px; border-radius:99px; border:1px solid #e8e4dc; background:#ffffff; color:#1c1b1a; cursor:pointer; font-family:'DM Sans',sans-serif; font-weight:700; margin-right:6px; }",
    )
    css = css.replace(
        ".wt-cr-follow:hover { background:rgba(255,255,255,0.14); }",
        ".wt-cr-follow:hover { background:#fafaf8; }",
    )
    css = css.replace(
        ".wt-all-home { display:none; background:#f7f5f0; min-height:calc(100vh - 236px); overflow-y:auto; color:#fff; padding:26px 32px 46px; }",
        ".wt-all-home { display:none; background:#f7f5f0; min-height:calc(100vh - 236px); overflow-y:auto; color:#1c1b1a; padding:26px 32px 46px; }",
    )
    css = css.replace(
        ".wt-all-hero { display:flex; align-items:flex-end; justify-content:space-between; gap:20px; padding:18px 0 24px; border-bottom:1px solid rgba(255,40,40,0.18); margin-bottom:22px; }",
        ".wt-all-hero { display:flex; align-items:flex-end; justify-content:space-between; gap:20px; padding:18px 0 24px; border-bottom:1px solid #e8e4dc; margin-bottom:22px; }",
    )
    css = css.replace(
        ".wt-all-kicker { font-size:11px; font-weight:800; text-transform:uppercase; letter-spacing:0.12em; color:rgba(255,120,120,0.65); margin-bottom:6px; }",
        ".wt-all-kicker { font-size:11px; font-weight:800; text-transform:uppercase; letter-spacing:0.12em; color:#c94a3c; margin-bottom:6px; }",
    )
    css = css.replace(
        ".wt-all-sub { font-size:13px; color:rgba(255,190,190,0.72); margin-top:8px; line-height:1.5; max-width:560px; }",
        ".wt-all-sub { font-size:13px; color:#5c5a57; margin-top:8px; line-height:1.5; max-width:560px; }",
    )
    css = css.replace(
        ".wt-all-stat { background:rgba(255,255,255,0.06); border:1px solid rgba(255,80,80,0.16); border-radius:10px; padding:10px 14px; min-width:112px; text-align:center; }",
        ".wt-all-stat { background:#ffffff; border:1px solid #e8e4dc; border-radius:10px; padding:10px 14px; min-width:112px; text-align:center; }",
    )
    css = css.replace(
        ".wt-all-stat strong { display:block; font-family:'Syne',sans-serif; font-size:20px; color:#fff; line-height:1; }",
        ".wt-all-stat strong { display:block; font-family:'Syne',sans-serif; font-size:20px; color:#1c1b1a; line-height:1; }",
    )
    css = css.replace(
        ".wt-all-stat span { display:block; font-size:10px; color:rgba(255,160,160,0.55); margin-top:4px; text-transform:uppercase; letter-spacing:0.06em; font-weight:700; }",
        ".wt-all-stat span { display:block; font-size:10px; color:#8a8884; margin-top:4px; text-transform:uppercase; letter-spacing:0.06em; font-weight:700; }",
    )
    css = css.replace(
        ".wt-all-card { position:relative; overflow:hidden; background:linear-gradient(135deg,rgba(232,93,76,0.16),rgba(255,255,255,0.04)); border:1px solid rgba(255,80,80,0.2); border-radius:14px; padding:18px; min-height:150px; cursor:pointer; transition:transform .15s,border-color .15s,box-shadow .15s; }",
        ".wt-all-card { position:relative; overflow:hidden; background:#ffffff; border:1px solid #e8e4dc; border-radius:14px; padding:18px; min-height:150px; cursor:pointer; transition:transform .15s,border-color .15s,box-shadow .15s; }",
    )
    css = css.replace(
        ".wt-all-card:hover { transform:translateY(-3px); border-color:rgba(232,93,76,0.62); box-shadow:0 14px 34px rgba(0,0,0,0.32); }",
        ".wt-all-card:hover { transform:translateY(-3px); border-color:#E85D4C; box-shadow:0 14px 34px rgba(28,27,26,0.1); }",
    )
    css = css.replace(
        ".wt-all-card-icon { font-family:'Syne',sans-serif; font-size:22px; font-weight:800; letter-spacing:0.04em; margin-bottom:14px; color:rgba(255,255,255,0.92); border:1px solid rgba(232,93,76,0.35); border-radius:12px; padding:12px 10px; text-align:center; background:rgba(255,255,255,0.06); }",
        ".wt-all-card-icon { font-family:'Syne',sans-serif; font-size:22px; font-weight:800; letter-spacing:0.04em; margin-bottom:14px; color:#1c1b1a; border:1px solid #e8e4dc; border-radius:12px; padding:12px 10px; text-align:center; background:#fafaf8; }",
    )
    css = css.replace(
        ".wt-all-card-name { font-family:'Syne',sans-serif; font-size:18px; font-weight:800; color:#fff; letter-spacing:-0.3px; }",
        ".wt-all-card-name { font-family:'Syne',sans-serif; font-size:18px; font-weight:800; color:#1c1b1a; letter-spacing:-0.3px; }",
    )
    css = css.replace(
        ".wt-all-card-meta { margin-top:6px; font-size:12px; color:rgba(255,190,190,0.72); display:flex; gap:10px; flex-wrap:wrap; }",
        ".wt-all-card-meta { margin-top:6px; font-size:12px; color:#5c5a57; display:flex; gap:10px; flex-wrap:wrap; }",
    )
    css = css.replace(
        ".wt-directory { display:none; background:#f7f5f0; height:calc(100vh - 236px); overflow-y:auto; color:#fff; }",
        ".wt-directory { display:none; background:#f7f5f0; height:calc(100vh - 236px); overflow-y:auto; color:#1c1b1a; }",
    )
    css = css.replace(
        ".wt-dir-back { display:inline-flex; align-items:center; gap:6px; margin:14px 0 0 24px; padding:7px 14px; background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.14); color:#fff; border-radius:99px; font-size:12px; font-weight:600; font-family:'DM Sans',sans-serif; cursor:pointer; }",
        ".wt-dir-back { display:inline-flex; align-items:center; gap:6px; margin:14px 0 0 24px; padding:7px 14px; background:#ffffff; border:1px solid #e8e4dc; color:#1c1b1a; border-radius:99px; font-size:12px; font-weight:600; font-family:'DM Sans',sans-serif; cursor:pointer; }",
    )
    css = css.replace(
        ".wt-dir-back:hover { background:rgba(255,255,255,0.12); }",
        ".wt-dir-back:hover { background:#fafaf8; }",
    )
    css = css.replace(
        ".wt-dir-header { display:flex; align-items:center; gap:20px; padding:24px 32px 22px; border-bottom:1px solid rgba(255,40,40,0.18); margin-top:10px; }",
        ".wt-dir-header { display:flex; align-items:center; gap:20px; padding:24px 32px 22px; border-bottom:1px solid #e8e4dc; margin-top:10px; }",
    )
    css = css.replace(
        ".wt-dir-stats { font-size:13px; color:rgba(255,180,180,0.75); margin-top:8px; display:flex; gap:18px; flex-wrap:wrap; }",
        ".wt-dir-stats { font-size:13px; color:#5c5a57; margin-top:8px; display:flex; gap:18px; flex-wrap:wrap; }",
    )
    css = css.replace(
        ".wt-dir-stats strong { color:#fff; font-family:'Syne',sans-serif; }",
        ".wt-dir-stats strong { color:#1c1b1a; font-family:'Syne',sans-serif; }",
    )
    css = css.replace(
        ".wt-dir-share { padding:10px 18px; background:rgba(255,255,255,0.08); color:#fff; border:1px solid rgba(255,255,255,0.18); border-radius:8px; font-size:13px; font-weight:700; font-family:'DM Sans',sans-serif; cursor:pointer; }",
        ".wt-dir-share { padding:10px 18px; background:#ffffff; color:#1c1b1a; border:1px solid #e8e4dc; border-radius:8px; font-size:13px; font-weight:700; font-family:'DM Sans',sans-serif; cursor:pointer; }",
    )
    css = css.replace(
        ".wt-dir-share:hover { background:rgba(255,255,255,0.15); }",
        ".wt-dir-share:hover { background:#fafaf8; }",
    )
    css = css.replace(
        ".wt-dir-section-head { font-size:11px; font-weight:800; text-transform:uppercase; letter-spacing:0.1em; color:rgba(255,120,120,0.55); padding:22px 32px 10px; }",
        ".wt-dir-section-head { font-size:11px; font-weight:800; text-transform:uppercase; letter-spacing:0.1em; color:#8a8884; padding:22px 32px 10px; }",
    )
    css = css.replace(
        ".wt-dir-card-title { font-size:14px; font-weight:700; color:#fff; line-height:1.25; overflow:hidden; text-overflow:ellipsis; display:-webkit-box; -webkit-line-clamp:2; line-clamp:2; -webkit-box-orient:vertical; }",
        ".wt-dir-card-title { font-size:14px; font-weight:700; color:#1c1b1a; line-height:1.25; overflow:hidden; text-overflow:ellipsis; display:-webkit-box; -webkit-line-clamp:2; line-clamp:2; -webkit-box-orient:vertical; }",
    )
    css = css.replace(
        ".wt-dir-card-name { font-size:12px; color:rgba(255,180,180,0.7); margin-top:3px; }",
        ".wt-dir-card-name { font-size:12px; color:#5c5a57; margin-top:3px; }",
    )
    css = css.replace(
        ".wt-dir-card-cat { font-size:11px; color:rgba(255,150,150,0.5); margin-top:3px; }",
        ".wt-dir-card-cat { font-size:11px; color:#8a8884; margin-top:3px; }",
    )
    css = css.replace(
        ".wt-dir-empty { padding:50px 32px; text-align:center; color:rgba(255,180,180,0.5); font-size:14px; }",
        ".wt-dir-empty { padding:50px 32px; text-align:center; color:#8a8884; font-size:14px; }",
    )
    css = css.replace(
        ".seller-page-card { width:min(980px,100%); max-height:92vh; overflow-y:auto; background:#f7f5f0; color:#fff; border:1px solid rgba(255,80,80,0.25); border-radius:22px; box-shadow:0 30px 90px rgba(0,0,0,0.72); font-family:'DM Sans',sans-serif; }",
        ".seller-page-card { width:min(980px,100%); max-height:92vh; overflow-y:auto; background:#ffffff; color:#1c1b1a; border:1px solid #e8e4dc; border-radius:22px; box-shadow:0 24px 64px rgba(28,27,26,0.14); font-family:'DM Sans',sans-serif; }",
    )
    css = css.replace(
        ".wt-skim-overlay { display:none; position:fixed; inset:0; z-index:6500000; background:#f7f5f0; align-items:center; justify-content:center; user-select:none; }",
        ".wt-skim-overlay { display:none; position:fixed; inset:0; z-index:6500000; background:rgba(247,245,240,0.96); align-items:center; justify-content:center; user-select:none; }",
    )
    css = css.replace(
        ".wt-skim-card { position:relative; width:min(420px, 100%); height:min(760px, 100%); background:#f7f5f0; border-radius:16px; overflow:hidden; box-shadow:0 30px 80px rgba(0,0,0,0.7); display:flex; flex-direction:column; }",
        ".wt-skim-card { position:relative; width:min(420px, 100%); height:min(760px, 100%); background:#ffffff; border:1px solid #e8e4dc; border-radius:16px; overflow:hidden; box-shadow:0 24px 56px rgba(28,27,26,0.18); display:flex; flex-direction:column; }",
    )
    css = css.replace(
        '<div style="display:flex;justify-content:flex-end;padding:8px 20px 0;background:#f7f5f0;">',
        '<div style="display:flex;justify-content:flex-end;padding:8px 20px 0;background:#f7f5f0;">',
    )
    return css


def patch_lightning(css: str) -> str:
    css = css.replace(".lr-wrap { background:#211e1c;", ".lr-wrap { background:#f7f5f0;")
    css = css.replace("#211e1c", "#f7f5f0")
    css = css.replace("#2e2a27", "#ffffff")
    css = css.replace(
        ".lr-how { background:rgba(255,255,255,0.04); border-bottom:1px solid rgba(255,40,40,0.1); padding:10px 32px; display:flex; align-items:center; gap:32px; overflow-x:auto; }",
        ".lr-how { background:#ffffff; border-bottom:1px solid #e8e4dc; padding:10px 32px; display:flex; align-items:center; gap:32px; overflow-x:auto; }",
    )
    css = css.replace(
        ".lr-how-text { font-size:12px; color:rgba(255,180,180,0.7); }",
        ".lr-how-text { font-size:12px; color:#5c5a57; }",
    )
    css = css.replace(
        ".lr-stage { display:flex; flex-direction:column; border-right:1px solid rgba(255,40,40,0.1); overflow-y:auto; }",
        ".lr-stage { display:flex; flex-direction:column; border-right:1px solid #e8e4dc; overflow-y:auto; background:#fafaf8; }",
    )
    css = css.replace(
        ".lr-on-deck { font-size:10px; font-weight:700; letter-spacing:0.1em; text-transform:uppercase; color:rgba(255,180,180,0.5); }",
        ".lr-on-deck { font-size:10px; font-weight:700; letter-spacing:0.1em; text-transform:uppercase; color:#8a8884; }",
    )
    css = css.replace(
        ".lr-seller-card { margin:16px 28px; background:rgba(255,255,255,0.04); border:1px solid rgba(232,93,76,0.2); border-radius:14px; overflow:hidden; }",
        ".lr-seller-card { margin:16px 28px; background:#ffffff; border:1px solid #e8e4dc; border-radius:14px; overflow:hidden; box-shadow:0 4px 20px rgba(28,27,26,0.06); }",
    )
    css = css.replace(
        ".lr-seller-name { font-family:'Syne',sans-serif; font-size:20px; font-weight:800; color:#fff; letter-spacing:-0.5px; }",
        ".lr-seller-name { font-family:'Syne',sans-serif; font-size:20px; font-weight:800; color:#1c1b1a; letter-spacing:-0.5px; }",
    )
    css = css.replace(
        ".lr-seller-handle { font-size:12px; color:rgba(255,150,150,0.6); margin-top:2px; }",
        ".lr-seller-handle { font-size:12px; color:#5c5a57; margin-top:2px; }",
    )
    css = css.replace(
        ".lr-seller-cat { font-size:11px; color:rgba(255,150,150,0.5); margin-top:4px; }",
        ".lr-seller-cat { font-size:11px; color:#8a8884; margin-top:4px; }",
    )
    css = css.replace(
        ".lr-seller-claim { font-size:13px; color:rgba(255,200,200,0.8); padding:0 20px 16px; font-style:italic; line-height:1.5; }",
        ".lr-seller-claim { font-size:13px; color:#5c5a57; padding:0 20px 16px; font-style:italic; line-height:1.5; }",
    )
    css = css.replace(
        ".lr-product-strip { border-top:1px solid rgba(255,40,40,0.12); padding:16px 20px; display:flex; align-items:center; gap:14px; background:rgba(30,26,22,0.72); }",
        ".lr-product-strip { border-top:1px solid #e8e4dc; padding:16px 20px; display:flex; align-items:center; gap:14px; background:#fafaf8; }",
    )
    css = css.replace(
        ".lr-prod-emoji { font-family:'Syne',sans-serif; font-size:18px; font-weight:800; flex-shrink:0; width:48px; height:48px; border-radius:12px; display:inline-flex; align-items:center; justify-content:center; background:rgba(255,255,255,0.08); border:1px solid rgba(255,255,255,0.12); color:#fff; }",
        ".lr-prod-emoji { font-size:28px; flex-shrink:0; width:48px; height:48px; border-radius:12px; display:inline-flex; align-items:center; justify-content:center; background:#ffffff; border:1px solid #e8e4dc; line-height:1; }",
    )
    css = css.replace(
        ".lr-prod-name { font-family:'Syne',sans-serif; font-size:18px; font-weight:800; color:#fff; letter-spacing:-0.3px; }",
        ".lr-prod-name { font-family:'Syne',sans-serif; font-size:18px; font-weight:800; color:#1c1b1a; letter-spacing:-0.3px; }",
    )
    css = css.replace(
        ".lr-prod-desc { font-size:12px; color:rgba(255,180,180,0.6); margin-top:3px; line-height:1.4; }",
        ".lr-prod-desc { font-size:12px; color:#5c5a57; margin-top:3px; line-height:1.4; }",
    )
    css = css.replace(
        ".lr-round-bar-bg { background:rgba(255,255,255,0.06); border-radius:99px; height:6px; overflow:hidden; }",
        ".lr-round-bar-bg { background:#e8e4dc; border-radius:99px; height:6px; overflow:hidden; }",
    )
    css = css.replace(
        ".lr-proof-text { font-size:12px; color:rgba(255,180,180,0.6); }",
        ".lr-proof-text { font-size:12px; color:#5c5a57; }",
    )
    css = css.replace(
        ".lr-buyer-av { width:24px; height:24px; border-radius:50%; background:#FFD6D6; border:2px solid #f7f5f0; display:flex; align-items:center; justify-content:center; font-size:9px; font-weight:800; color:#E85D4C; margin-left:-6px; }",
        ".lr-buyer-av { width:24px; height:24px; border-radius:50%; background:#FFD6D6; border:2px solid #ffffff; display:flex; align-items:center; justify-content:center; font-size:9px; font-weight:800; color:#E85D4C; margin-left:-6px; }",
    )
    css = css.replace(
        ".lr-watch-btn { padding:16px 20px; background:rgba(255,255,255,0.06); border:1px solid rgba(232,93,76,0.25); border-radius:10px; color:rgba(255,180,180,0.8); font-size:13px; font-weight:700; font-family:'DM Sans',sans-serif; cursor:pointer; white-space:nowrap; }",
        ".lr-watch-btn { padding:16px 20px; background:#ffffff; border:1px solid #e8e4dc; border-radius:10px; color:#1c1b1a; font-size:13px; font-weight:700; font-family:'DM Sans',sans-serif; cursor:pointer; white-space:nowrap; }",
    )
    css = css.replace(
        ".lr-watch-btn:hover { background:rgba(255,255,255,0.1); }",
        ".lr-watch-btn:hover { background:#fafaf8; }",
    )
    css = css.replace(
        ".lr-panel-toolbar input { flex:1; background:rgba(255,255,255,0.05); color:#fff; font-family:'DM Sans',sans-serif; font-size:12px; padding:8px 12px; border:1px solid rgba(232,93,76,0.2); border-radius:8px; outline:none; }",
        ".lr-panel-toolbar input { flex:1; background:#ffffff; color:#1c1b1a; font-family:'DM Sans',sans-serif; font-size:12px; padding:8px 12px; border:1px solid #e8e4dc; border-radius:8px; outline:none; }",
    )
    css = css.replace(
        ".lr-panel-toolbar input::placeholder { color:rgba(255,150,150,0.45); }",
        ".lr-panel-toolbar input::placeholder { color:#9a9690; }",
    )
    css = css.replace(
        ".lr-panel-toolbar input:focus { border-color:rgba(232,93,76,0.55); }",
        ".lr-panel-toolbar input:focus { border-color:#E85D4C; }",
    )
    css = css.replace(
        ".lr-panel-count { font-size:11px; color:rgba(255,180,180,0.55); font-weight:700; white-space:nowrap; flex-shrink:0; }",
        ".lr-panel-count { font-size:11px; color:#5c5a57; font-weight:700; white-space:nowrap; flex-shrink:0; }",
    )
    css = css.replace(
        ".lr-tile { background:rgba(255,255,255,0.04); border:1px solid rgba(232,93,76,0.22); border-radius:12px; display:flex; flex-direction:column; position:relative; transition:border-color .15s,background .15s; padding:10px 12px 12px; gap:8px; }",
        ".lr-tile { background:#ffffff; border:1px solid #e8e4dc; border-radius:12px; display:flex; flex-direction:column; position:relative; transition:border-color .15s,background .15s,box-shadow .15s; padding:10px 12px 12px; gap:8px; box-shadow:0 2px 8px rgba(28,27,26,0.04); }",
    )
    css = css.replace(
        ".lr-tile:hover { border-color:rgba(232,93,76,0.55); background:rgba(255,255,255,0.06); }",
        ".lr-tile:hover { border-color:#E85D4C; background:#fff; box-shadow:0 6px 20px rgba(28,27,26,0.08); }",
    )
    css = css.replace(
        ".lr-tile-name { font-family:'Syne',sans-serif; font-size:11px; font-weight:800; color:#fff; letter-spacing:-0.2px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }",
        ".lr-tile-name { font-family:'Syne',sans-serif; font-size:11px; font-weight:800; color:#1c1b1a; letter-spacing:-0.2px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }",
    )
    css = css.replace(
        ".lr-tile-handle { font-size:9px; color:rgba(255,150,150,0.5); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }",
        ".lr-tile-handle { font-size:9px; color:#8a8884; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }",
    )
    css = css.replace(
        ".lr-tile-emoji { font-family:'Syne',sans-serif; font-size:11px; font-weight:800; flex-shrink:0; line-height:1; width:30px; height:30px; border-radius:8px; display:inline-flex; align-items:center; justify-content:center; background:rgba(255,255,255,0.08); border:1px solid rgba(255,255,255,0.15); color:#fff; }",
        ".lr-tile-emoji { font-size:20px; flex-shrink:0; line-height:1; width:34px; height:34px; border-radius:8px; display:inline-flex; align-items:center; justify-content:center; background:#fafaf8; border:1px solid #e8e4dc; }",
    )
    css = css.replace(
        ".lr-tile-prod { font-family:'Syne',sans-serif; font-size:12px; font-weight:800; color:#fff; letter-spacing:-0.15px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }",
        ".lr-tile-prod { font-family:'Syne',sans-serif; font-size:12px; font-weight:800; color:#1c1b1a; letter-spacing:-0.15px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }",
    )
    css = css.replace(
        ".lr-tile-cat { font-size:9px; color:rgba(255,150,150,0.5); margin-top:1px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }",
        ".lr-tile-cat { font-size:9px; color:#8a8884; margin-top:1px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }",
    )
    css = css.replace(
        ".lr-tile-meta { display:flex; align-items:center; gap:6px; font-size:10px; color:rgba(255,180,180,0.6); }",
        ".lr-tile-meta { display:flex; align-items:center; gap:6px; font-size:10px; color:#5c5a57; }",
    )
    css = css.replace(
        ".lr-tile-stock-bar { height:3px; background:rgba(255,255,255,0.05); border-radius:99px; overflow:hidden; }",
        ".lr-tile-stock-bar { height:3px; background:#e8e4dc; border-radius:99px; overflow:hidden; }",
    )
    css = css.replace(
        ".lr-stage.is-golden .lr-tile { border-color:rgba(255,215,0,0.45); background:linear-gradient(135deg,rgba(255,215,0,0.05),rgba(255,255,255,0.04)); }",
        ".lr-stage.is-golden .lr-tile { border-color:rgba(255,215,0,0.55); background:linear-gradient(135deg,rgba(255,215,0,0.12),#ffffff); }",
    )
    css = css.replace(
        ".lr-queue { background:#ffffff; display:flex; flex-direction:column; overflow:hidden; }",
        ".lr-queue { background:#ffffff; border-left:1px solid #e8e4dc; display:flex; flex-direction:column; overflow:hidden; }",
    )
    css = css.replace(
        ".lr-queue-head { padding:16px 18px 12px; border-bottom:1px solid rgba(255,40,40,0.1); }",
        ".lr-queue-head { padding:16px 18px 12px; border-bottom:1px solid #e8e4dc; }",
    )
    css = css.replace(
        ".lr-queue-title { font-family:'Syne',sans-serif; font-size:14px; font-weight:800; color:#fff; margin-bottom:2px; }",
        ".lr-queue-title { font-family:'Syne',sans-serif; font-size:14px; font-weight:800; color:#1c1b1a; margin-bottom:2px; }",
    )
    css = css.replace(
        ".lr-queue-sub { font-size:11px; color:rgba(255,120,120,0.45); }",
        ".lr-queue-sub { font-size:11px; color:#5c5a57; }",
    )
    css = css.replace(
        ".lr-q-item { display:flex; align-items:center; gap:10px; padding:12px 16px; border-bottom:1px solid rgba(255,30,30,0.07); cursor:pointer; transition:background .12s; position:relative; }",
        ".lr-q-item { display:flex; align-items:center; gap:10px; padding:12px 16px; border-bottom:1px solid #e8e4dc; cursor:pointer; transition:background .12s; position:relative; }",
    )
    css = css.replace(
        ".lr-q-item:hover { background:rgba(255,255,255,0.03); }",
        ".lr-q-item:hover { background:#fafaf8; }",
    )
    css = css.replace(
        ".lr-q-name { font-size:13px; font-weight:700; color:rgba(255,255,255,0.85); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }",
        ".lr-q-name { font-size:13px; font-weight:700; color:#1c1b1a; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }",
    )
    css = css.replace(
        ".lr-q-product { font-size:11px; color:rgba(255,120,120,0.5); margin-top:2px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }",
        ".lr-q-product { font-size:11px; color:#8a8884; margin-top:2px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }",
    )
    css = css.replace(
        ".lr-q-mini-text { flex:1; min-width:0; font-size:11px; color:rgba(255,220,220,0.85); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }",
        ".lr-q-mini-text { flex:1; min-width:0; font-size:11px; color:#1c1b1a; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }",
    )
    css = css.replace(
        ".lr-sell-cta-title { font-size:13px; font-weight:700; color:rgba(255,180,180,0.7); margin-bottom:4px; }",
        ".lr-sell-cta-title { font-size:13px; font-weight:700; color:#1c1b1a; margin-bottom:4px; }",
    )
    css = css.replace(
        ".lr-sell-cta-sub { font-size:11px; color:rgba(255,120,120,0.4); margin-bottom:10px; }",
        ".lr-sell-cta-sub { font-size:11px; color:#5c5a57; margin-bottom:10px; }",
    )
    css = css.replace(
        ".lr-round-label-right { color:rgba(255,150,150,0.5); font-size:10px; }",
        ".lr-round-label-right { color:#8a8884; font-size:10px; }",
    )
    return css


def patch_golden(css: str) -> str:
    css = css.replace(
        ".gr-wrap { background:#211e1c; min-height:calc(100vh - 40px); display:flex; flex-direction:column; position:relative; overflow:hidden; }",
        ".gr-wrap { background:#f7f5f0; min-height:calc(100vh - 40px); display:flex; flex-direction:column; position:relative; overflow:hidden; }",
    )
    css = css.replace(
        ".gr-how { position:relative; background:rgba(255,215,0,0.05); border-bottom:1px solid rgba(255,215,0,0.18); padding:10px 32px; display:flex; align-items:center; gap:24px; overflow-x:auto; }",
        ".gr-how { position:relative; background:#ffffff; border-bottom:1px solid #e8e4dc; padding:10px 32px; display:flex; align-items:center; gap:24px; overflow-x:auto; }",
    )
    css = css.replace(
        ".gr-how-text { font-size:12px; color:rgba(255,230,170,0.8); }",
        ".gr-how-text { font-size:12px; color:#5c5a57; }",
    )
    css = css.replace(
        ".gr-how-text strong { color:#dcc9a4; }",
        ".gr-how-text strong { color:#8b6914; }",
    )
    return css


# --- apply ---
text = replace_between(
    text,
    '<div id="p-watch" class="pg" style="display:none;"><style>\n',
    "\n</style>\n<nav>\n  <a href=\"#\" class=\"logo\" onclick=\"go('home');return false;\">light<span>shop</span></a>\n  <div class=\"nav-links\">\n    <a href=\"#\" onclick=\"go('home');return false;\">Home</a>\n    <span style=\"font-size:14px;font-weight:700;color:#E85D4C;\">Watch Live</span>\n  </div>\n",
    patch_watch,
)

text = replace_between(
    text,
    '<div id="p-lightning" class="pg" style="display:none;"><style>\n',
    "\n</style>\n<nav>\n  <a href=\"#\" class=\"logo\" onclick=\"go('home');return false;\">light<span>shop</span></a>\n  <div class=\"nav-links\">\n    <a href=\"#\" onclick=\"go('home');return false;\">Home</a>\n    <span style=\"font-size:14px;font-weight:700;color:#E85D4C;display:flex;align-items:center;gap:6px;\"><span style=\"width:7px;height:7px;border-radius:50%;background:#E85D4C;animation:pulse 1s infinite;display:inline-block;\"></span>Lightning Round</span>\n  </div>\n",
    patch_lightning,
)

text = replace_between(
    text,
    '<div id="p-golden" class="pg" style="display:none;"><style>\n',
    "\n</style>\n<nav>\n  <a href=\"#\" class=\"logo\" onclick=\"go('home');return false;\">light<span>shop</span></a>\n  <div class=\"nav-links\">\n    <a href=\"#\" onclick=\"go('home');return false;\">Home</a>\n    <a href=\"#\" onclick=\"go('lightning');return false;\">Lightning</a>\n    <span style=\"font-size:14px;font-weight:700;color:#dcc9a4;display:flex;align-items:center;gap:6px;\"><span style=\"width:7px;height:7px;border-radius:50%;background:#ffd700;animation:pulse 1s infinite;display:inline-block;\"></span>Golden Round</span>\n  </div>\n",
    patch_golden,
)

path.write_text(text, encoding="utf-8")
print("patched watch, lightning, golden shells")
