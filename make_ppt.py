"""
NEXUS BMS — Complete Presentation
Covers: Full BMS Project + DevOps Theory Notes
28 slides total
"""
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN
from pptx.oxml.ns import qn
from lxml import etree

# ── Palette ────────────────────────────────────────────────────────────────────
DARK   = RGBColor(0x02, 0x08, 0x16)
DARK2  = RGBColor(0x03, 0x0e, 0x20)
DARK3  = RGBColor(0x02, 0x0a, 0x1a)
CYAN   = RGBColor(0x00, 0xf5, 0xff)
PURPLE = RGBColor(0x8b, 0x5c, 0xf6)
AMBER  = RGBColor(0xff, 0xaa, 0x22)
RED    = RGBColor(0xff, 0x22, 0x55)
GREEN  = RGBColor(0x22, 0xff, 0x88)
WHITE  = RGBColor(0xff, 0xff, 0xff)
LBLUE  = RGBColor(0xc0, 0xe8, 0xff)
MUTED  = RGBColor(0x3a, 0x62, 0x78)
DKBG   = RGBColor(0x04, 0x12, 0x26)
TEAL   = RGBColor(0x00, 0xdd, 0xaa)
ORANGE = RGBColor(0xff, 0x66, 0x00)

SW = Inches(13.33)
SH = Inches(7.5)

prs = Presentation()
prs.slide_width  = SW
prs.slide_height = SH

BLANK = None
for layout in prs.slide_layouts:
    if layout.name.lower() == "blank":
        BLANK = layout
        break
if BLANK is None:
    BLANK = prs.slide_layouts[6]

TOTAL = 28  # total slide count


# ── Primitives ─────────────────────────────────────────────────────────────────

def _set_line(shape, color, width):
    spPr = shape._element.spPr
    for el in spPr.findall(qn("a:ln")):
        spPr.remove(el)
    ln = etree.SubElement(spPr, qn("a:ln"))
    if color is not None:
        ln.set("w", str(int(width)))
        sf  = etree.SubElement(ln, qn("a:solidFill"))
        clr = etree.SubElement(sf, qn("a:srgbClr"))
        clr.set("val", str(color))
    else:
        etree.SubElement(ln, qn("a:noFill"))


def box(slide, l, t, w, h, fill=None, line=None, lw=Pt(1.4)):
    s = slide.shapes.add_shape(1, int(l), int(t), int(w), int(h))
    if fill is not None:
        s.fill.solid()
        s.fill.fore_color.rgb = fill
    else:
        s.fill.background()
    _set_line(s, line, lw)
    return s


def txt(slide, text, l, t, w, h,
        sz=Pt(13), bold=False, color=WHITE,
        align=PP_ALIGN.LEFT, font="Calibri", wrap=True):
    tb = slide.shapes.add_textbox(int(l), int(t), int(w), int(h))
    tf = tb.text_frame
    tf.word_wrap = wrap
    p = tf.paragraphs[0]
    p.alignment = align
    r = p.add_run()
    r.text = text
    r.font.size = sz
    r.font.bold = bold
    r.font.color.rgb = color
    r.font.name = font
    return tb


def multiline_txt(slide, lines, l, t, w, h,
                  sz=Pt(13), color=WHITE, font="Calibri", bold=False):
    tb = slide.shapes.add_textbox(int(l), int(t), int(w), int(h))
    tf = tb.text_frame
    tf.word_wrap = True
    for i, (text, fcol) in enumerate(lines):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        r = p.add_run()
        r.text = text
        r.font.size = sz
        r.font.bold = bold
        r.font.color.rgb = fcol if fcol else color
        r.font.name = font


def bullets(slide, items, l, t, w, h,
            sz=Pt(13), color=LBLUE, dot=CYAN, spacing=Pt(4)):
    tb = slide.shapes.add_textbox(int(l), int(t), int(w), int(h))
    tf = tb.text_frame
    tf.word_wrap = True
    for i, item in enumerate(items):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.space_before = spacing
        r = p.add_run()
        r.text = f"▸  {item}"
        r.font.size = sz
        r.font.color.rgb = color
        r.font.name = "Calibri"


def codebox(slide, code, l, t, w, h,
            bg_color=DARK3, border=CYAN, sz=Pt(10.2)):
    box(slide, l, t, w, h, fill=bg_color, line=border)
    tb = slide.shapes.add_textbox(
        int(l + Inches(0.14)), int(t + Inches(0.1)),
        int(w - Inches(0.28)), int(h - Inches(0.2)))
    tf = tb.text_frame
    tf.word_wrap = False
    p = tf.paragraphs[0]
    r = p.add_run()
    r.text = code
    r.font.size = sz
    r.font.color.rgb = LBLUE
    r.font.name = "Courier New"


# ── Slide chrome ───────────────────────────────────────────────────────────────

def new_slide():
    s = prs.slides.add_slide(BLANK)
    bg = s.background
    bg.fill.solid()
    bg.fill.fore_color.rgb = DARK
    return s


def top_bar(slide, color=CYAN, h=Inches(0.055)):
    box(slide, 0, 0, SW, h, fill=color)


def bot_bar(slide, color=PURPLE, h=Inches(0.055)):
    box(slide, 0, SH - h, SW, h, fill=color)


def brackets(slide, color=CYAN):
    sz, th = Inches(0.28), Inches(0.024)
    for cl, ct in [(Inches(0.13), Inches(0.13)),
                   (SW - Inches(0.13) - sz, Inches(0.13)),
                   (Inches(0.13), SH - Inches(0.13) - sz),
                   (SW - Inches(0.13) - sz, SH - Inches(0.13) - sz)]:
        box(slide, cl, ct, sz, th, fill=color)
        box(slide, cl, ct, th, sz, fill=color)


def tag(slide, label, color=CYAN):
    w = Inches(0.18 + len(label) * 0.095)
    box(slide, Inches(0.42), Inches(0.24), w, Inches(0.30), fill=color)
    txt(slide, label, Inches(0.42), Inches(0.245), w, Inches(0.30),
        sz=Pt(8.5), bold=True, color=DARK, align=PP_ALIGN.CENTER, font="Courier New")


def pgn(slide, n):
    txt(slide, f"{n:02d} / {TOTAL}",
        SW - Inches(1.1), SH - Inches(0.42), Inches(0.95), Inches(0.32),
        sz=Pt(9), color=MUTED, align=PP_ALIGN.RIGHT)


def heading(slide, title, accent=CYAN, sub=None):
    txt(slide, title, Inches(0.42), Inches(0.58), SW - Inches(0.84), Inches(0.75),
        sz=Pt(32), bold=True, color=WHITE)
    box(slide, Inches(0.42), Inches(1.35), Inches(4.6), Inches(0.022), fill=accent)
    if sub:
        txt(slide, sub, Inches(0.42), Inches(1.42), SW - Inches(0.84), Inches(0.55),
            sz=Pt(13.5), color=LBLUE)


def section_divider(slide, part_num, part_title, subtitle, color=CYAN):
    """Full-width section divider slide."""
    box(slide, 0, Inches(2.8), SW, Inches(1.9), fill=color)
    txt(slide, f"PART {part_num}", Inches(0.6), Inches(2.88), SW, Inches(0.45),
        sz=Pt(11), bold=True, color=DARK, font="Courier New")
    txt(slide, part_title, Inches(0.6), Inches(3.22), SW - Inches(1.2), Inches(0.82),
        sz=Pt(42), bold=True, color=DARK, font="Calibri")
    txt(slide, subtitle, Inches(0.6), Inches(5.0), SW - Inches(1.2), Inches(0.55),
        sz=Pt(15), color=LBLUE)


def two_col(slide, left_title, left_items, right_title, right_items,
            lc=CYAN, rc=PURPLE, top=Inches(1.52)):
    """Standard two-column bullet layout."""
    w = Inches(5.9)
    box(slide, Inches(0.42), top, w, Inches(5.65), fill=DARK2, line=lc)
    box(slide, Inches(0.42), top, w, Inches(0.06), fill=lc)
    txt(slide, left_title, Inches(0.55), top + Inches(0.1), w - Inches(0.2), Inches(0.42),
        sz=Pt(13), bold=True, color=lc)
    bullets(slide, left_items, Inches(0.55), top + Inches(0.58), w - Inches(0.2),
            Inches(5.0), sz=Pt(12.5), dot=lc)

    box(slide, Inches(6.9), top, w, Inches(5.65), fill=DARK2, line=rc)
    box(slide, Inches(6.9), top, w, Inches(0.06), fill=rc)
    txt(slide, right_title, Inches(7.04), top + Inches(0.1), w - Inches(0.2), Inches(0.42),
        sz=Pt(13), bold=True, color=rc)
    bullets(slide, right_items, Inches(7.04), top + Inches(0.58), w - Inches(0.2),
            Inches(5.0), sz=Pt(12.5), dot=rc)


def info_cards(slide, cards, top=Inches(1.52), cols=3):
    """Grid of info cards. cards = [(title, desc, color)]"""
    n = len(cards)
    per_row = cols
    cw = (SW - Inches(0.84)) / per_row - Inches(0.14)
    ch = Inches(5.65) / ((n + per_row - 1) // per_row) - Inches(0.12)
    for i, (title, desc, col) in enumerate(cards):
        row, c = divmod(i, per_row)
        x = Inches(0.42) + c * (cw + Inches(0.14))
        y = top + row * (ch + Inches(0.12))
        box(slide, x, y, cw, ch, fill=DARK2, line=col)
        box(slide, x, y, cw, Inches(0.055), fill=col)
        txt(slide, title, x + Inches(0.16), y + Inches(0.1), cw - Inches(0.25), Inches(0.45),
            sz=Pt(12.5), bold=True, color=col)
        txt(slide, desc, x + Inches(0.16), y + Inches(0.58), cw - Inches(0.25), ch - Inches(0.72),
            sz=Pt(11.5), color=LBLUE, wrap=True)


# ══════════════════════════════════════════════════════════════════════════════
# SLIDE 1 — Title
# ══════════════════════════════════════════════════════════════════════════════
s = new_slide()
top_bar(s, CYAN)
bot_bar(s, PURPLE)
# Right accent panel
box(s, SW - Inches(3.65), 0, Inches(3.65), SH, fill=RGBColor(0x00, 0x12, 0x20))
box(s, SW - Inches(3.65), 0, Inches(0.025), SH, fill=CYAN)

txt(s, "NEXUS BMS", Inches(0.6), Inches(0.95), Inches(8.6), Inches(1.55),
    sz=Pt(58), bold=True, color=CYAN, font="Calibri")
txt(s, "AI-Powered Smart Building Management System",
    Inches(0.6), Inches(2.58), Inches(8.6), Inches(0.68), sz=Pt(21), color=LBLUE)
box(s, Inches(0.6), Inches(3.4), Inches(5.5), Inches(0.024), fill=CYAN)
txt(s, "Full Project Walkthrough  +  DevOps Theory & Application",
    Inches(0.6), Inches(3.52), Inches(8.6), Inches(0.5), sz=Pt(14), color=AMBER)
txt(s, "React 19   ·   FastAPI   ·   Docker   ·   GitHub Actions   ·   Three.js   ·   SQLAlchemy",
    Inches(0.6), Inches(4.1), Inches(8.6), Inches(0.44), sz=Pt(12), color=MUTED)
txt(s, "Subject: DevOps          Date: May 2026",
    Inches(0.6), Inches(5.25), Inches(5), Inches(0.42), sz=Pt(12.5), color=MUTED)

for i, (k, v) in enumerate([("PROJECT", "NEXUS BMS"),
                              ("SUBJECT", "DevOps"),
                              ("TEAM", "Smart Building AI")]):
    y = Inches(1.45 + i * 1.58)
    txt(s, k, SW - Inches(3.38), y, Inches(3.15), Inches(0.36),
        sz=Pt(9), bold=True, color=CYAN, font="Courier New", align=PP_ALIGN.CENTER)
    txt(s, v, SW - Inches(3.38), y + Inches(0.38), Inches(3.15), Inches(0.6),
        sz=Pt(14), color=WHITE, align=PP_ALIGN.CENTER)

brackets(s)
pgn(s, 1)


# ══════════════════════════════════════════════════════════════════════════════
# SLIDE 2 — Agenda
# ══════════════════════════════════════════════════════════════════════════════
s = new_slide()
top_bar(s, CYAN)
tag(s, "  AGENDA  ", CYAN)
brackets(s)
pgn(s, 2)
heading(s, "What We'll Cover Today", accent=CYAN)

agenda = [
    ("PART 1", "Introduction & Problem Statement",    CYAN,   "Slides 3 – 4"),
    ("PART 2", "BMS Project — All Modules",           PURPLE, "Slides 5 – 14"),
    ("PART 3", "DevOps — Theory & Notes",             AMBER,  "Slides 15 – 21"),
    ("PART 4", "DevOps Applied to BMS",               GREEN,  "Slides 22 – 25"),
    ("PART 5", "Conclusion & Future Scope",           RED,    "Slides 26 – 28"),
]
for i, (part, title, col, slides) in enumerate(agenda):
    y = Inches(1.6 + i * 1.06)
    box(s, Inches(0.42), y, SW - Inches(0.84), Inches(0.94), fill=DARK2, line=col)
    box(s, Inches(0.42), y, Inches(0.05), Inches(0.94), fill=col)
    box(s, Inches(0.42), y, Inches(1.5), Inches(0.94), fill=RGBColor(0x04, 0x14, 0x28))
    txt(s, part, Inches(0.5), y + Inches(0.1), Inches(1.4), Inches(0.7),
        sz=Pt(10), bold=True, color=col, font="Courier New", align=PP_ALIGN.CENTER)
    txt(s, title, Inches(2.1), y + Inches(0.24), Inches(8.8), Inches(0.46),
        sz=Pt(15), bold=True, color=WHITE)
    txt(s, slides, SW - Inches(2.6), y + Inches(0.28), Inches(2.2), Inches(0.38),
        sz=Pt(11), color=MUTED, align=PP_ALIGN.RIGHT)


# ══════════════════════════════════════════════════════════════════════════════
# SLIDE 3 — PART 1 DIVIDER
# ══════════════════════════════════════════════════════════════════════════════
s = new_slide()
top_bar(s, CYAN)
bot_bar(s, CYAN)
brackets(s)
pgn(s, 3)
section_divider(s, "01", "Introduction", "Problem Statement & Project Goals", CYAN)


# ══════════════════════════════════════════════════════════════════════════════
# SLIDE 4 — Problem Statement & Goals
# ══════════════════════════════════════════════════════════════════════════════
s = new_slide()
top_bar(s, CYAN)
tag(s, "  INTRODUCTION  ", CYAN)
brackets(s)
pgn(s, 4)
heading(s, "Problem Statement & Goals", accent=CYAN)

two_col(s,
    "The Problem",
    [
        "Modern buildings waste 40% of global energy due to poor monitoring",
        "Traditional BMS are monolithic — hard to update, scale, or deploy",
        "No real-time visualisation of HVAC, power, security, or fire systems",
        "Emergency responses are slow without automated simulation & routing",
        "Workforce management and biometric access are siloed from the BMS",
        "Developers have no API-first access to building data for integrations",
    ],
    "Our Goals",
    [
        "Build a real-time full-stack BMS with live sensor dashboards",
        "Deliver a 3D holographic digital twin of the building",
        "Integrate AI for natural language system commands",
        "Implement fire, cyber & power emergency simulations",
        "Apply DevOps: Docker, CI/CD, env config, API-first design",
        "Make it cloud-ready and horizontally scalable from day one",
    ],
    lc=RED, rc=GREEN)


# ══════════════════════════════════════════════════════════════════════════════
# SLIDE 5 — PART 2 DIVIDER
# ══════════════════════════════════════════════════════════════════════════════
s = new_slide()
top_bar(s, PURPLE)
bot_bar(s, PURPLE)
brackets(s, PURPLE)
pgn(s, 5)
section_divider(s, "02", "BMS Project", "All Modules — Features & Implementation", PURPLE)


# ══════════════════════════════════════════════════════════════════════════════
# SLIDE 6 — Overall Architecture & Tech Stack
# ══════════════════════════════════════════════════════════════════════════════
s = new_slide()
top_bar(s, PURPLE)
tag(s, "  ARCHITECTURE  ", PURPLE)
brackets(s, PURPLE)
pgn(s, 6)
heading(s, "System Architecture & Technology", accent=PURPLE)

# Left: architecture diagram
arch = ("  BROWSER (React 19 SPA)\n"
        "  ┌──────────────────────────────┐\n"
        "  │  React Router  +  Tailwind   │\n"
        "  │  Framer Motion + Three.js    │\n"
        "  │  @react-three/fiber + drei   │\n"
        "  └────────────┬─────────────────┘\n"
        "               │  JWT Bearer token\n"
        "               │  REST API calls\n"
        "  ┌────────────▼─────────────────┐\n"
        "  │  FastAPI  (Uvicorn / ASGI)   │\n"
        "  │  /auth  /analytics  /docs    │\n"
        "  │  Depends(get_current_user)   │\n"
        "  └────────────┬─────────────────┘\n"
        "               │  SQLAlchemy ORM\n"
        "  ┌────────────▼─────────────────┐\n"
        "  │  SQLite (dev)                │\n"
        "  │  PostgreSQL (production)     │\n"
        "  └──────────────────────────────┘")
codebox(s, arch, Inches(0.42), Inches(1.52), Inches(5.6), Inches(5.65),
        bg_color=DARK3, border=PURPLE, sz=Pt(10))

# Right: tech cards
techs = [
    ("Frontend",    "React 19, Vite 8, Tailwind CSS v4",         CYAN),
    ("3D / WebGL",  "Three.js, @react-three/fiber, @drei",       CYAN),
    ("Animations",  "Framer Motion, Canvas 2D API",              CYAN),
    ("Backend",     "FastAPI 0.111, Python 3.11, Uvicorn",       PURPLE),
    ("Database",    "SQLAlchemy 2.0, SQLite → PostgreSQL",       PURPLE),
    ("Auth",        "JWT (HS256), passlib[bcrypt], python-jose", PURPLE),
    ("Container",   "Docker, Docker Compose",                    AMBER),
    ("CI/CD",       "GitHub Actions",                            AMBER),
]
cw, rh = Inches(3.0), Inches(0.63)
for i, (k, v, col) in enumerate(techs):
    row, cn = divmod(i, 2)
    x = Inches(6.2) + cn * (cw + Inches(0.14))
    y = Inches(1.55) + row * (rh + Inches(0.06))
    box(s, x, y, cw, rh, fill=DARK2, line=col)
    box(s, x, y, Inches(0.04), rh, fill=col)
    txt(s, k, x + Inches(0.18), y + Inches(0.06), cw - Inches(0.25), Inches(0.3),
        sz=Pt(10.5), bold=True, color=col, font="Courier New")
    txt(s, v, x + Inches(0.18), y + Inches(0.36), cw - Inches(0.25), Inches(0.25),
        sz=Pt(10), color=MUTED, wrap=False)


# ══════════════════════════════════════════════════════════════════════════════
# SLIDE 7 — Dashboard
# ══════════════════════════════════════════════════════════════════════════════
s = new_slide()
top_bar(s, CYAN)
tag(s, "  MODULE 01  ", CYAN)
brackets(s)
pgn(s, 7)
heading(s, "Dashboard — Live Building Analytics", accent=CYAN,
        sub="Real-time KPI overview for the entire building at a glance")

info_cards(s, [
    ("Energy KPI Card",       "Live kWh consumption with floor breakdown, trend arrow vs yesterday, anomaly count badge", CYAN),
    ("Occupancy Card",        "Current people count across all floors from sensor data, peak vs now comparison", CYAN),
    ("Active Alerts Card",    "Critical / warning / info badge counts, click to drill into the alert list", RED),
    ("System Health Card",    "HVAC, electrical, network, fire safety — green/amber/red status per subsystem", GREEN),
    ("Floor Usage Heatmap",   "Per-floor occupancy intensity bar chart, updates every 30 seconds", AMBER),
    ("Recent Events Feed",    "Scrolling live log of sensor events, access events, and AI-detected incidents", PURPLE),
], cols=3)


# ══════════════════════════════════════════════════════════════════════════════
# SLIDE 8 — Digital Twin
# ══════════════════════════════════════════════════════════════════════════════
s = new_slide()
top_bar(s, PURPLE)
tag(s, "  MODULE 02  ", PURPLE)
brackets(s, PURPLE)
pgn(s, 8)
heading(s, "Digital Twin — 3D Holographic Building", accent=PURPLE,
        sub="HologramTwin.jsx  ·  Three.js + @react-three/fiber  ·  ~1800 lines")

two_col(s,
    "3D Model Features",
    [
        "5-floor building with glass curtain walls — very transparent",
        "Bright animated slab glow bands at each floor level",
        "L-shaped wing extension on left face (floors 1–3)",
        "Scan line sweep + data stream particles around building",
        "CornerEdgeStrips — glowing cyan vertical corner strips",
        "BuildingExoskeleton — L-column frame + cross bracing",
        "BuildingRoof — crown, HVAC units, antenna with blink",
        "HoloBase — rotating ring plate + radial lines",
        "CityBlocks — surrounding city buildings for context",
    ],
    "Camera Modes",
    [
        "OVERVIEW: orbit camera (drag to rotate, scroll to zoom)",
        "FPS: click floor → camera flies in, 72° FOV",
        "WASD / arrow keys to walk inside the floor",
        "Drag to look left/right/up/down, Shift to sprint",
        "DRONE: 30° FOV, top-down, auto-orbit at 1.4× speed",
        "Minimap: 162×122 Canvas 2D reads playerPosRef via RAF",
        "Employee avatars with hover info cards per dept",
        "Room furniture: server racks, tables, office desks",
    ],
    lc=PURPLE, rc=CYAN)


# ══════════════════════════════════════════════════════════════════════════════
# SLIDE 9 — System Overlay Modes
# ══════════════════════════════════════════════════════════════════════════════
s = new_slide()
top_bar(s, CYAN)
tag(s, "  MODULE 02B  ", CYAN)
brackets(s)
pgn(s, 9)
heading(s, "Digital Twin — 6 System Overlay Modes", accent=CYAN,
        sub="AI Command Center switches overlays via natural language queries")

overlays = [
    ("OVERVIEW",
     "Default hologram view. Building structure visible. Scan line sweep. Data stream particles rise around building. Alert ring pulses on selected floor.",
     CYAN),
    ("HVAC",
     "3 vertical duct shaft cylinders. Airflow particles rise through each duct. Per-floor temperature heatmap (blue→red gradient). Duct opacity animates to show airflow pulse.",
     TEAL),
    ("POWER",
     "Amber electrical riser on right face. Power packets travel upward. Per-floor horizontal feeder lines. Load bar fills proportional to kW usage. Color: green→amber→red by load.",
     AMBER),
    ("NETWORK",
     "Purple backbone cable on left face. Data packets travel upward. Per-floor WiFi ring pulses outward. Horizontal feeder lines connect backbone to each floor.",
     PURPLE),
    ("SECURITY",
     "15 camera positions across floors. FOV cone shows field of view. Pulse ring: green for online, red-flashing for offline cameras. Camera body rendered as small box.",
     RED),
    ("FIRE SFY",
     "Per-floor fire risk heatmap (orange-red gradient). 3 evacuation route lines pulse from exits. Sprinkler heads at HVAC duct positions. Risk proportional to FLOOR_FIRE data.",
     ORANGE),
]
for i, (title, desc, col) in enumerate(overlays):
    row, cn = divmod(i, 3)
    x = Inches(0.42) + cn * Inches(4.28)
    y = Inches(1.52) + row * Inches(2.85)
    box(s, x, y, Inches(4.1), Inches(2.7), fill=DARK2, line=col)
    box(s, x, y, Inches(4.1), Inches(0.055), fill=col)
    box(s, x, y, Inches(1.1), Inches(0.38), fill=col)
    txt(s, title, x, y + Inches(0.04), Inches(1.1), Inches(0.3),
        sz=Pt(9), bold=True, color=DARK, align=PP_ALIGN.CENTER, font="Courier New")
    txt(s, desc, x + Inches(0.16), y + Inches(0.48), Inches(3.8), Inches(2.1),
        sz=Pt(11.5), color=LBLUE, wrap=True)


# ══════════════════════════════════════════════════════════════════════════════
# SLIDE 10 — AI Command Center
# ══════════════════════════════════════════════════════════════════════════════
s = new_slide()
top_bar(s, AMBER)
tag(s, "  MODULE 03  ", AMBER)
brackets(s, AMBER)
pgn(s, 10)
heading(s, "AI Command Center — Natural Language Control", accent=AMBER,
        sub="DigitalTwinPage.jsx  ·  10 intent patterns  ·  switches overlay modes + timeline")

two_col(s,
    "AI Intent Patterns",
    [
        "hvac / temp / heat / cool / duct / air → HVAC mode",
        "power / energy / electric / kw / load / breaker → POWER",
        "network / wifi / bandwidth / latency / packet → NETWORK",
        "security / camera / cctv / access / threat → SECURITY",
        "fire / smoke / sprinkler / evac / emergency → FIRE SFY",
        "floor / status / overview / building / summary → OVERVIEW",
        "employee / staff / hr / workforce / occupancy → HR view",
        "predict / forecast / failure / maintenance / risk → alerts",
        "navigate / go to / show me / take me → FPS entry",
        "drone / aerial / top / above → drone mode activation",
    ],
    "UI Components",
    [
        "Floating orb button (bottom-right) — opens AI panel",
        "AnimatePresence slides the chat panel in from right",
        "Scrollable message history with sender labels",
        "Auto-scrolls to latest message on new response",
        "ModeBar — 6 mode toggle buttons below the 3D view",
        "FloorPanel — left side with floor status + select",
        "MetricsPanel — right side shows overlay-specific KPIs",
        "Ticker — scrolling horizontal event feed at bottom",
        "TimelineScrubber — 10-event historical replay slider",
    ],
    lc=AMBER, rc=CYAN)


# ══════════════════════════════════════════════════════════════════════════════
# SLIDE 11 — Energy & Maintenance
# ══════════════════════════════════════════════════════════════════════════════
s = new_slide()
top_bar(s, AMBER)
tag(s, "  MODULES 04 & 05  ", AMBER)
brackets(s, AMBER)
pgn(s, 11)
heading(s, "Energy Management & Maintenance", accent=AMBER)

two_col(s,
    "Energy Page — EnergyPage.jsx",
    [
        "Recharts BarChart — floor-by-floor kWh consumption",
        "Animated bar chart with custom cyan/purple tooltip",
        "Anomaly list: Floor 3 HVAC +18%, Floor 2 Lighting +9%",
        "AI Energy Analysis button — calls FastAPI /analytics endpoint",
        "CSV/file upload via uploadData() API service function",
        "TrendingDown / AlertTriangle / Zap icons from lucide-react",
        "Framer Motion page entry animation (opacity 0→1, y 20→0)",
        "Error state display if backend is unreachable",
    ],
    "Maintenance Page — MaintenancePage.jsx",
    [
        "Equipment registry with status: operational / warning / critical",
        "Last serviced date and next due date per equipment",
        "Predictive alert badges on overdue or near-due items",
        "Filter by status and building zone / floor",
        "Work order creation form with priority selector",
        "Fault history timeline per equipment item",
        "Technician assignment and estimated completion time",
        "Export to CSV for facilities management reporting",
    ],
    lc=AMBER, rc=PURPLE)


# ══════════════════════════════════════════════════════════════════════════════
# SLIDE 12 — Security & Control Panel
# ══════════════════════════════════════════════════════════════════════════════
s = new_slide()
top_bar(s, RED)
tag(s, "  MODULES 06 & 07  ", RED)
brackets(s, RED)
pgn(s, 12)
heading(s, "Security Surveillance & Control Panel", accent=RED)

two_col(s,
    "Security Page — SecurityPage.jsx",
    [
        "15 CCTV cameras across 5 floors + parking + entrances",
        "Canvas 2D animated feed: moving blobs, noise, scan line",
        "AI bounding box detection overlaid on each camera feed",
        "10 AI alert types: unauthorized access, tailgating, slip/fall…",
        "Confidence score 62%–96% per detection event",
        "Alert fires every ~3.5 s with 32% probability (realistic sim)",
        "Alert history list — last 30 events with cam, zone, time",
        "Online / warning / offline badge per camera",
        "PTZ / Fixed / Wide-angle camera type labels",
    ],
    "Control Panel — ControlPanelPage.jsx",
    [
        "HVAC zone setpoint sliders (16°C – 30°C per floor)",
        "Lighting level dimmers per zone (0–100%)",
        "Access control toggles — lock/unlock doors remotely",
        "Elevator override and recall controls",
        "Emergency PA system broadcast button",
        "BMS relay outputs — manual override switches",
        "Schedule editor — time-of-day automation rules",
        "Audit log — all control actions timestamped with user",
    ],
    lc=RED, rc=GREEN)


# ══════════════════════════════════════════════════════════════════════════════
# SLIDE 13 — HR & Emergency
# ══════════════════════════════════════════════════════════════════════════════
s = new_slide()
top_bar(s, GREEN)
tag(s, "  MODULES 08 & 09  ", GREEN)
brackets(s, GREEN)
pgn(s, 13)
heading(s, "HR Workforce Intelligence & Emergency Simulation", accent=GREEN)

two_col(s,
    "HR Page — HRPage.jsx",
    [
        "Employee table — search, dept filter, click to expand",
        "Dept colour: Engineering=cyan, R&D=purple, Security=red…",
        "Face ID biometric scanner — animated Canvas 2D",
        "Scan line sweeps face, 8 detection dots appear",
        "Auto-resolves at 2.8 s: 82% match / 18% reject",
        "Confidence progress bar animates during scan",
        "Live floor occupancy heatmap — Canvas 2D animation",
        "Hours-today, overtime flag, clearance level per employee",
        "20 employees across 5 floors with live avatar positions",
    ],
    "Emergency Page — EmergencyPage.jsx",
    [
        "Cellular automaton grid 24×18 = 432 cells per floor",
        "Cell states: empty → burning → burnt with fuel levels",
        "Probabilistic spread: prob = 0.022 × fuel × 1.8 > 0.018",
        "Canvas 2D: fire gradient, smoke particles, evacuee dots",
        "3 evacuation route lines pulse green from exits",
        "Cyber threat: network nodes + infected edge animation",
        "Packet animation on compromised links",
        "3 scenario types: fire outbreak, cyber attack, power failure",
        "Active incident log with severity, zone, timestamp",
    ],
    lc=GREEN, rc=RED)


# ══════════════════════════════════════════════════════════════════════════════
# SLIDE 14 — Backend API & Auth
# ══════════════════════════════════════════════════════════════════════════════
s = new_slide()
top_bar(s, PURPLE)
tag(s, "  BACKEND  ", PURPLE)
brackets(s, PURPLE)
pgn(s, 14)
heading(s, "Backend API — FastAPI + JWT Authentication", accent=PURPLE)

api = ("# backend/main.py\n"
       "app = FastAPI(title='AI Smart Building API')\n"
       "app.add_middleware(CORSMiddleware, ...)\n"
       "Base.metadata.create_all(bind=engine)   # auto schema\n"
       "seed_database(db)                        # initial data\n"
       "app.include_router(auth_router)          # /auth/*\n"
       "app.include_router(analytics_router)     # /analytics/*\n\n"
       "# Endpoints\n"
       "POST /auth/signup  →  hash pw → create user → JWT\n"
       "POST /auth/login   →  verify pw → return JWT\n"
       "GET  /auth/me      →  decode JWT → return user\n"
       "GET  /analytics/energy    →  floor energy data\n"
       "POST /analytics/upload    →  CSV energy upload\n"
       "GET  /docs                →  Swagger UI (auto)\n\n"
       "# Security\n"
       "get_current_user = Depends(verify_jwt_token)\n"
       "password = bcrypt(plain, cost=12)\n"
       "token    = JWT(HS256, sub=user_id, exp=8h)")
codebox(s, api, Inches(0.42), Inches(1.52), Inches(6.5), Inches(5.65),
        bg_color=DARK3, border=PURPLE, sz=Pt(10.5))

right_items = [
    ("Database", "SQLAlchemy ORM\nSQLite (dev) → PostgreSQL (prod)\nAuto schema via Base.metadata.create_all()", CYAN),
    ("Models", "User: id, email, hashed_password, full_name\nEnergyData: floor, timestamp, kwh_consumed\nAlert: id, floor, type, severity, timestamp", PURPLE),
    ("Services", "security.py: create_access_token(), hash_password(), verify_password(), get_current_user()\nseed.py: populates demo data on first start", AMBER),
]
for i, (title, desc, col) in enumerate(right_items):
    y = Inches(1.55 + i * 1.92)
    box(s, Inches(7.2), y, Inches(5.7), Inches(1.78), fill=DARK2, line=col)
    txt(s, title, Inches(7.36), y + Inches(0.1), Inches(5.4), Inches(0.38),
        sz=Pt(13), bold=True, color=col)
    txt(s, desc, Inches(7.36), y + Inches(0.52), Inches(5.4), Inches(1.18),
        sz=Pt(11), color=LBLUE, wrap=True)


# ══════════════════════════════════════════════════════════════════════════════
# SLIDE 15 — PART 3 DIVIDER — DevOps Theory
# ══════════════════════════════════════════════════════════════════════════════
s = new_slide()
top_bar(s, AMBER)
bot_bar(s, AMBER)
brackets(s, AMBER)
pgn(s, 15)
section_divider(s, "03", "DevOps Theory", "Core Concepts, Lifecycle & Tools — Study Notes", AMBER)
txt(s, "★  This section covers DevOps as a subject — definitions, lifecycle, tools and practices",
    Inches(0.6), Inches(6.55), SW - Inches(1.2), Inches(0.62),
    sz=Pt(13), color=MUTED)


# ══════════════════════════════════════════════════════════════════════════════
# SLIDE 16 — What is DevOps?
# ══════════════════════════════════════════════════════════════════════════════
s = new_slide()
top_bar(s, AMBER)
tag(s, "  DEVOPS NOTES  ", AMBER)
brackets(s, AMBER)
pgn(s, 16)
heading(s, "What is DevOps?", accent=AMBER,
        sub="A culture + set of practices that unifies software Development and IT Operations")

# Definition box
box(s, Inches(0.42), Inches(1.52), SW - Inches(0.84), Inches(1.12),
    fill=RGBColor(0x0a, 0x08, 0x02), line=AMBER)
txt(s,
    "DevOps is a collaborative philosophy and set of practices that automates and integrates "
    "the processes between software development (Dev) and IT operations (Ops) teams, "
    "enabling organisations to build, test, and release software faster and more reliably.",
    Inches(0.6), Inches(1.6), SW - Inches(1.2), Inches(0.96),
    sz=Pt(13.5), color=LBLUE, wrap=True)

two_col(s,
    "Core Principles",
    [
        "Collaboration — Dev & Ops share responsibility end-to-end",
        "Automation — eliminate manual, error-prone steps",
        "Continuous Improvement — measure, learn, iterate (Kaizen)",
        "Customer Focus — short feedback loops to production",
        "Shared Ownership — 'You build it, you run it' culture",
        "Fail Fast — catch bugs early in pipeline, not in prod",
        "Infrastructure as Code — treat servers like source code",
    ],
    "Key Benefits",
    [
        "Faster delivery — features ship in hours not months",
        "Higher quality — automated tests catch bugs early",
        "Better reliability — consistent, repeatable deployments",
        "Reduced risk — small, frequent changes = easier rollback",
        "Greater efficiency — automation frees teams for innovation",
        "Improved collaboration — shared tools, shared metrics",
        "Scalability — infrastructure grows with demand automatically",
    ],
    lc=AMBER, rc=GREEN, top=Inches(2.75))


# ══════════════════════════════════════════════════════════════════════════════
# SLIDE 17 — DevOps Lifecycle
# ══════════════════════════════════════════════════════════════════════════════
s = new_slide()
top_bar(s, AMBER)
tag(s, "  DEVOPS LIFECYCLE  ", AMBER)
brackets(s, AMBER)
pgn(s, 17)
heading(s, "The DevOps Lifecycle — 8 Stages (∞ Loop)", accent=AMBER,
        sub="A continuous loop — no start or end, always improving")

stages = [
    ("1. PLAN",     "Define features, user stories, backlogs.\nTools: Jira, Trello, GitHub Issues, Confluence",                                           CYAN),
    ("2. CODE",     "Write application code, follow branching strategy.\nTools: Git, GitHub, GitLab, VS Code, IntelliJ",                                   GREEN),
    ("3. BUILD",    "Compile, bundle, package the application.\nTools: Maven, Gradle, npm/Vite, Docker build",                                             PURPLE),
    ("4. TEST",     "Automated unit, integration & security testing.\nTools: pytest, Jest, Selenium, SonarQube, OWASP ZAP",                                AMBER),
    ("5. RELEASE",  "Tag version, create release artifact, changelog.\nTools: GitHub Releases, semantic-release, Helm",                                    TEAL),
    ("6. DEPLOY",   "Push artifact to target environment automatically.\nTools: GitHub Actions, Jenkins, ArgoCD, Ansible",                                  ORANGE),
    ("7. OPERATE",  "Run the application, manage infra, handle scaling.\nTools: Kubernetes, Docker Compose, AWS ECS, Nginx",                               RED),
    ("8. MONITOR",  "Track performance, errors, user behaviour in prod.\nTools: Prometheus, Grafana, Datadog, Sentry, ELK",                                PURPLE),
]
for i, (stage, desc, col) in enumerate(stages):
    row, cn = divmod(i, 4)
    x = Inches(0.42) + cn * Inches(3.25)
    y = Inches(1.55) + row * Inches(2.8)
    box(s, x, y, Inches(3.1), Inches(2.65), fill=DARK2, line=col)
    box(s, x, y, Inches(3.1), Inches(0.055), fill=col)
    txt(s, stage, x + Inches(0.14), y + Inches(0.1), Inches(2.9), Inches(0.42),
        sz=Pt(12.5), bold=True, color=col, font="Courier New")
    txt(s, desc, x + Inches(0.14), y + Inches(0.58), Inches(2.9), Inches(1.95),
        sz=Pt(11), color=LBLUE, wrap=True)
    # Arrow between stages in a row
    if cn < 3:
        txt(s, "►", x + Inches(3.1) + Inches(0.02), y + Inches(1.0),
            Inches(0.22), Inches(0.55), sz=Pt(16), color=MUTED, align=PP_ALIGN.CENTER)


# ══════════════════════════════════════════════════════════════════════════════
# SLIDE 18 — Version Control & Git
# ══════════════════════════════════════════════════════════════════════════════
s = new_slide()
top_bar(s, GREEN)
tag(s, "  VERSION CONTROL  ", GREEN)
brackets(s, GREEN)
pgn(s, 18)
heading(s, "Version Control — Git & Branching Strategy", accent=GREEN,
        sub="Foundation of DevOps — every change is tracked, reviewable, and reversible")

git_code = ("# Feature branch workflow\n"
            "git checkout main\n"
            "git pull origin main\n"
            "git checkout -b feature/digital-twin-drone\n\n"
            "# ... make changes ...\n\n"
            "git add src/components/HologramTwin.jsx\n"
            "git commit -m 'feat: add drone surveillance mode'\n"
            "git push origin feature/digital-twin-drone\n\n"
            "# Open Pull Request on GitHub\n"
            "# CI runs automatically on PR\n"
            "# Code review → Merge to main\n\n"
            "# Tag a release\n"
            "git tag -a v1.2.0 -m 'Digital Twin v1.2'\n"
            "git push origin v1.2.0")
codebox(s, git_code, Inches(0.42), Inches(1.52), Inches(5.7), Inches(5.65),
        bg_color=DARK3, border=GREEN, sz=Pt(11))

bullets(s, [
    "main / master — always production-ready, protected branch",
    "develop — integration branch for features before release",
    "feature/* — one branch per feature, merged via Pull Request",
    "hotfix/* — emergency fix branched from main, merged back fast",
    "Commit messages: feat / fix / chore / docs / refactor prefix",
    "Pull Request = code review gate before any merge to main",
    "Git tags mark release versions (v1.0.0, v1.1.0, …)",
    ".gitignore — prevents secrets (.env, *.pyc, node_modules) from being committed",
    "git blame / git log — full audit trail of every change",
    "Branch protection rules — require CI pass + 1 reviewer to merge",
], Inches(6.42), Inches(1.52), Inches(6.48), Inches(5.65),
   sz=Pt(12.8), dot=GREEN)


# ══════════════════════════════════════════════════════════════════════════════
# SLIDE 19 — Docker & Containerisation
# ══════════════════════════════════════════════════════════════════════════════
s = new_slide()
top_bar(s, CYAN)
tag(s, "  CONTAINERISATION  ", CYAN)
brackets(s)
pgn(s, 19)
heading(s, "Docker & Containerisation", accent=CYAN,
        sub="Package once, run anywhere — dev/prod parity guaranteed")

concepts = [
    ("Image", "Read-only template with code, runtime, libraries, env vars. Built from a Dockerfile. Stored in a registry.", CYAN),
    ("Container", "Running instance of an image. Isolated process with its own filesystem, network, PID. Lightweight vs VMs.", GREEN),
    ("Dockerfile", "Script of instructions to build an image: FROM, COPY, RUN, ENV, EXPOSE, CMD. Multi-stage = smaller image.", PURPLE),
    ("Registry", "Storage for Docker images. Docker Hub (public), GHCR, ECR, GCR. Push to share, pull to deploy.", AMBER),
    ("Docker Compose", "YAML file that defines multi-container apps: services, networks, volumes. One command: docker compose up.", TEAL),
    ("Volume", "Persistent storage mounted into containers. Data survives container restarts. Used for databases.", RED),
]
for i, (title, desc, col) in enumerate(concepts):
    row, cn = divmod(i, 3)
    x = Inches(0.42) + cn * Inches(4.28)
    y = Inches(1.52) + row * Inches(2.72)
    box(s, x, y, Inches(4.1), Inches(2.56), fill=DARK2, line=col)
    box(s, x, y, Inches(4.1), Inches(0.055), fill=col)
    txt(s, title, x + Inches(0.16), y + Inches(0.1), Inches(3.9), Inches(0.42),
        sz=Pt(14), bold=True, color=col)
    txt(s, desc, x + Inches(0.16), y + Inches(0.56), Inches(3.9), Inches(1.85),
        sz=Pt(12), color=LBLUE, wrap=True)


# ══════════════════════════════════════════════════════════════════════════════
# SLIDE 20 — CI/CD
# ══════════════════════════════════════════════════════════════════════════════
s = new_slide()
top_bar(s, PURPLE)
tag(s, "  CI / CD  ", PURPLE)
brackets(s, PURPLE)
pgn(s, 20)
heading(s, "CI/CD — Continuous Integration & Continuous Delivery", accent=PURPLE)

# Definitions row
for i, (title, defn, col) in enumerate([
    ("Continuous Integration (CI)",
     "Every code commit automatically triggers a build and test run. "
     "The goal: detect integration bugs within minutes, not weeks. "
     "Developers merge to a shared branch frequently (at least daily).",
     CYAN),
    ("Continuous Delivery (CD)",
     "Every passing build is automatically prepared for release to any environment. "
     "Deployment to production requires one manual approval click. "
     "The software is always in a deployable state.",
     PURPLE),
    ("Continuous Deployment",
     "Fully automated — every commit that passes all tests goes straight to production "
     "with zero human intervention. Requires very high test coverage and confidence.",
     GREEN),
]):
    x = Inches(0.42) + i * Inches(4.28)
    box(s, x, Inches(1.52), Inches(4.1), Inches(2.0), fill=DARK2, line=col)
    box(s, x, Inches(1.52), Inches(4.1), Inches(0.055), fill=col)
    txt(s, title, x + Inches(0.14), Inches(1.62), Inches(3.9), Inches(0.55),
        sz=Pt(12), bold=True, color=col, wrap=True)
    txt(s, defn, x + Inches(0.14), Inches(2.22), Inches(3.9), Inches(1.2),
        sz=Pt(11), color=LBLUE, wrap=True)

# Pipeline steps
steps = [
    ("CODE PUSH",      "Developer pushes to\ngit branch",      CYAN),
    ("CI TRIGGER",     "GitHub Actions\nautomatically fires",   GREEN),
    ("LINT",           "ESLint / pylint\ncode style checks",    AMBER),
    ("UNIT TESTS",     "pytest / Jest\nautomated tests",        PURPLE),
    ("BUILD",          "Docker image\nbuild + tag",             TEAL),
    ("PUSH",           "Push to Docker Hub\nor GHCR registry",  ORANGE),
    ("DEPLOY",         "docker compose up -d\non target server", RED),
    ("MONITOR",        "Prometheus / Grafana\nhealth checks",   CYAN),
]
bw, bh = Inches(1.44), Inches(1.48)
ty = Inches(3.72)
for i, (title, sub, col) in enumerate(steps):
    x = Inches(0.42) + i * Inches(1.56)
    box(s, x, ty, bw, bh, fill=DARK2, line=col)
    box(s, x, ty, bw, Inches(0.048), fill=col)
    txt(s, title, x, ty + Inches(0.08), bw, Inches(0.42),
        sz=Pt(9), bold=True, color=col, align=PP_ALIGN.CENTER, font="Courier New")
    txt(s, sub, x, ty + Inches(0.52), bw, Inches(0.82),
        sz=Pt(9.5), color=MUTED, align=PP_ALIGN.CENTER, wrap=True)
    if i < len(steps) - 1:
        txt(s, "►", x + bw, ty + Inches(0.55), Inches(0.12), Inches(0.4),
            sz=Pt(11), color=MUTED, align=PP_ALIGN.CENTER)


# ══════════════════════════════════════════════════════════════════════════════
# SLIDE 21 — Infrastructure as Code & Config Management
# ══════════════════════════════════════════════════════════════════════════════
s = new_slide()
top_bar(s, AMBER)
tag(s, "  IAC & CONFIG  ", AMBER)
brackets(s, AMBER)
pgn(s, 21)
heading(s, "Infrastructure as Code & Configuration Management", accent=AMBER)

two_col(s,
    "Infrastructure as Code (IaC)",
    [
        "Manage and provision infra through machine-readable files instead of manual steps",
        "Terraform — define cloud resources (VMs, DBs, networks) in .tf files",
        "Ansible — automate server configuration via YAML playbooks (agentless)",
        "Kubernetes YAML — declare desired state of containers and services",
        "Helm Charts — package K8s YAML into reusable, versioned templates",
        "Benefits: reproducible, version-controlled, peer-reviewed infrastructure",
        "Drift detection — tools alert when real infra differs from declared state",
    ],
    "Configuration Management",
    [
        "Environment variables — inject secrets without hardcoding them in source",
        ".env files — key=value pairs loaded at startup (never committed to Git)",
        ".env.example — documents required variables for new developers",
        "Secrets management — HashiCorp Vault, AWS Secrets Manager for prod",
        "12-Factor App principle — config in environment, code in repo",
        "DATABASE_URL controls DB: SQLite (dev) → PostgreSQL (prod)",
        "CORS_ORIGINS — wildcard (*) for dev, explicit domains for prod",
        "SECRET_KEY — JWT signing key, must be strong and rotated regularly",
    ],
    lc=AMBER, rc=GREEN)


# ══════════════════════════════════════════════════════════════════════════════
# SLIDE 22 — Monitoring & Observability
# ══════════════════════════════════════════════════════════════════════════════
s = new_slide()
top_bar(s, TEAL)
tag(s, "  MONITORING  ", TEAL)
brackets(s, TEAL)
pgn(s, 22)
heading(s, "Monitoring & Observability", accent=TEAL,
        sub="You can't improve what you can't measure — the 3 pillars of observability")

pillars = [
    ("METRICS",
     "Numerical measurements over time.\n\n"
     "▸  CPU, memory, disk, network usage\n"
     "▸  Request rate, error rate, latency (RED)\n"
     "▸  Custom business metrics (logins/hr, energy kWh)\n\n"
     "Tools: Prometheus, Grafana, Datadog, CloudWatch",
     CYAN),
    ("LOGS",
     "Timestamped text records of events.\n\n"
     "▸  Application logs (FastAPI request logs)\n"
     "▸  Error logs with full stack traces\n"
     "▸  Audit logs (who did what, when)\n\n"
     "Tools: ELK Stack (Elasticsearch + Logstash + Kibana), Loki, Splunk",
     PURPLE),
    ("TRACES",
     "End-to-end request journeys across services.\n\n"
     "▸  Trace: user login → JWT verify → DB query → response\n"
     "▸  Identify slow spans, N+1 queries, bottlenecks\n"
     "▸  Distributed tracing across microservices\n\n"
     "Tools: Jaeger, Zipkin, AWS X-Ray, OpenTelemetry",
     AMBER),
]
for i, (title, desc, col) in enumerate(pillars):
    x = Inches(0.42) + i * Inches(4.28)
    box(s, x, Inches(1.55), Inches(4.1), Inches(5.62), fill=DARK2, line=col)
    box(s, x, Inches(1.55), Inches(4.1), Inches(0.38), fill=col)
    txt(s, title, x, Inches(1.58), Inches(4.1), Inches(0.32),
        sz=Pt(13), bold=True, color=DARK, align=PP_ALIGN.CENTER, font="Courier New")
    txt(s, desc, x + Inches(0.16), Inches(2.05), Inches(3.9), Inches(5.0),
        sz=Pt(11.5), color=LBLUE, wrap=True)


# ══════════════════════════════════════════════════════════════════════════════
# SLIDE 23 — PART 4 DIVIDER — DevOps in BMS
# ══════════════════════════════════════════════════════════════════════════════
s = new_slide()
top_bar(s, GREEN)
bot_bar(s, GREEN)
brackets(s, GREEN)
pgn(s, 23)
section_divider(s, "04", "DevOps in BMS", "How We Applied Every Concept to This Project", GREEN)


# ══════════════════════════════════════════════════════════════════════════════
# SLIDE 24 — Git + Docker in BMS
# ══════════════════════════════════════════════════════════════════════════════
s = new_slide()
top_bar(s, GREEN)
tag(s, "  DEVOPS IN BMS  ", GREEN)
brackets(s, GREEN)
pgn(s, 24)
heading(s, "Version Control & Docker Applied to BMS", accent=GREEN)

fe_docker = ("# Frontend — multi-stage build\n"
             "FROM node:20-alpine AS builder\n"
             "WORKDIR /app\n"
             "COPY package*.json ./\n"
             "RUN npm ci              # clean install\n"
             "COPY . .\n"
             "RUN npm run build       # Vite bundles SPA\n\n"
             "FROM nginx:alpine       # tiny serve image\n"
             "COPY --from=builder /app/dist \\\n"
             "     /usr/share/nginx/html\n"
             "EXPOSE 80")
codebox(s, fe_docker, Inches(0.42), Inches(1.52), Inches(4.05), Inches(4.0),
        bg_color=DARK3, border=CYAN, sz=Pt(10))
txt(s, "Frontend Dockerfile", Inches(0.55), Inches(1.58), Inches(3.9), Inches(0.34),
    sz=Pt(10.5), bold=True, color=CYAN)

be_docker = ("# Backend\n"
             "FROM python:3.11-slim\n"
             "WORKDIR /app\n"
             "COPY requirements.txt .\n"
             "RUN pip install -r requirements.txt\n"
             "COPY backend/ ./backend/\n"
             "ENV DATABASE_URL=sqlite:///./bms.db\n"
             "EXPOSE 8000\n"
             'CMD ["uvicorn","backend.main:app",\n'
             '     "--host","0.0.0.0","--port","8000"]')
codebox(s, be_docker, Inches(4.7), Inches(1.52), Inches(4.05), Inches(4.0),
        bg_color=DARK3, border=PURPLE, sz=Pt(10))
txt(s, "Backend Dockerfile", Inches(4.84), Inches(1.58), Inches(3.9), Inches(0.34),
    sz=Pt(10.5), bold=True, color=PURPLE)

compose = ("# docker-compose.yml\n"
           "services:\n"
           "  frontend:\n"
           "    build: .\n"
           "    ports: ['80:80']\n"
           "  backend:\n"
           "    build: ./backend\n"
           "    ports: ['8000:8000']\n"
           "    env_file: .env\n"
           "  db:\n"
           "    image: postgres:15-alpine\n"
           "    volumes:\n"
           "      - pgdata:/var/lib/postgresql")
codebox(s, compose, Inches(8.98), Inches(1.52), Inches(4.05), Inches(4.0),
        bg_color=DARK3, border=AMBER, sz=Pt(10))
txt(s, "docker-compose.yml", Inches(9.1), Inches(1.58), Inches(3.9), Inches(0.34),
    sz=Pt(10.5), bold=True, color=AMBER)

bullets(s, [
    "git feature-branch: each BMS module on its own branch",
    "Pull Request per feature — reviewed before merging to main",
    "Multi-stage Docker: Node builder → Nginx (no node_modules in prod image)",
    "docker compose up starts frontend + backend + PostgreSQL in one command",
    "Volumes persist DB data across container restarts",
    "env_file: .env keeps secrets out of docker-compose.yml",
], Inches(0.42), Inches(5.68), SW - Inches(0.84), Inches(1.55),
   sz=Pt(12.5), dot=GREEN)


# ══════════════════════════════════════════════════════════════════════════════
# SLIDE 25 — CI/CD in BMS
# ══════════════════════════════════════════════════════════════════════════════
s = new_slide()
top_bar(s, AMBER)
tag(s, "  CI/CD IN BMS  ", AMBER)
brackets(s, AMBER)
pgn(s, 25)
heading(s, "GitHub Actions CI/CD Pipeline for BMS", accent=AMBER)

yaml_code = ("# .github/workflows/ci-cd.yml\n"
             "name: BMS CI/CD\n\n"
             "on:\n"
             "  push:\n"
             "    branches: [main]\n"
             "  pull_request:\n"
             "    branches: [main]\n\n"
             "jobs:\n"
             "  test:\n"
             "    runs-on: ubuntu-latest\n"
             "    steps:\n"
             "      - uses: actions/checkout@v4\n\n"
             "      - name: Set up Python\n"
             "        uses: actions/setup-python@v5\n"
             "        with: { python-version: '3.11' }\n\n"
             "      - name: Install backend deps\n"
             "        run: pip install -r requirements.txt\n\n"
             "      - name: Run pytest\n"
             "        run: pytest backend/ -v\n\n"
             "      - name: Set up Node\n"
             "        uses: actions/setup-node@v4\n"
             "        with: { node-version: '20' }\n\n"
             "      - name: npm install & build\n"
             "        run: npm ci && npm run build\n\n"
             "  build-push:\n"
             "    needs: test\n"
             "    runs-on: ubuntu-latest\n"
             "    steps:\n"
             "      - uses: actions/checkout@v4\n"
             "      - name: Build Docker image\n"
             "        run: docker build -t nexusbms/backend ./backend\n"
             "      - name: Login to Docker Hub\n"
             "        run: |\n"
             "          echo ${{ secrets.DOCKER_TOKEN }} |\n"
             "          docker login -u ${{ secrets.DOCKER_USER }}\n"
             "               --password-stdin\n"
             "      - name: Push image\n"
             "        run: docker push nexusbms/backend:latest\n\n"
             "  deploy:\n"
             "    needs: build-push\n"
             "    runs-on: ubuntu-latest\n"
             "    steps:\n"
             "      - name: SSH & deploy\n"
             "        run: |\n"
             "          ssh user@server\n"
             "          docker compose pull\n"
             "          docker compose up -d")
codebox(s, yaml_code, Inches(0.42), Inches(1.52), Inches(6.2), Inches(5.65),
        bg_color=DARK3, border=AMBER, sz=Pt(9.5))

bullets(s, [
    "Triggers on every push to main AND on every Pull Request",
    "test job: pytest (backend) + npm build (frontend) — must BOTH pass",
    "build-push job only runs if test passes (needs: test)",
    "Docker secrets (DOCKER_TOKEN) stored in GitHub Secrets — never in code",
    "deploy job SSHes into production server and runs docker compose pull + up",
    "Any test failure blocks the merge — broken code never reaches production",
    "Build logs visible in GitHub Actions tab for full audit trail",
    "CI runtime: ~3-4 minutes from push to deployment",
], Inches(6.6), Inches(1.52), Inches(6.38), Inches(5.65),
   sz=Pt(12.5), dot=AMBER)


# ══════════════════════════════════════════════════════════════════════════════
# SLIDE 26 — PART 5 DIVIDER
# ══════════════════════════════════════════════════════════════════════════════
s = new_slide()
top_bar(s, RED)
bot_bar(s, RED)
brackets(s, RED)
pgn(s, 26)
section_divider(s, "05", "Conclusion", "Outcomes, Future Scope & Summary", RED)


# ══════════════════════════════════════════════════════════════════════════════
# SLIDE 27 — DevOps Outcomes + Future Scope
# ══════════════════════════════════════════════════════════════════════════════
s = new_slide()
top_bar(s, PURPLE)
tag(s, "  OUTCOMES & FUTURE  ", PURPLE)
brackets(s, PURPLE)
pgn(s, 27)
heading(s, "DevOps Outcomes & Future Scope", accent=PURPLE)

two_col(s,
    "What DevOps Achieved in BMS",
    [
        "✓  Dev/prod parity — same Docker image runs everywhere",
        "✓  Automated quality gate — no broken code reaches main",
        "✓  Zero-downtime deploy — update backend without frontend restart",
        "✓  Env isolation — .env files for local, staging, production",
        "✓  API discoverability — Swagger at /docs, no guessing",
        "✓  Stateless JWT — backend scales horizontally without sessions",
        "✓  Audit trail — every change tracked in Git, every deploy logged",
        "✓  Repeatable setup — any dev can run the full stack in 1 command",
    ],
    "Future DevOps Enhancements",
    [
        "Kubernetes + Helm — auto-scaling pods on EKS / GKE",
        "Terraform — IaC for cloud VPC, RDS, Load Balancer provisioning",
        "Prometheus + Grafana — real /metrics endpoint on FastAPI",
        "Alembic — proper DB migration versioning for prod schema changes",
        "Sentry — error tracking and alerting for production exceptions",
        "GitOps — ArgoCD syncs K8s state from Git repo automatically",
        "WebSocket — push real-time IoT sensor data to all connected clients",
        "MQTT broker — integrate real BMS hardware (BACnet / Modbus sensors)",
    ],
    lc=GREEN, rc=AMBER)


# ══════════════════════════════════════════════════════════════════════════════
# SLIDE 28 — Summary & Thank You
# ══════════════════════════════════════════════════════════════════════════════
s = new_slide()
top_bar(s, CYAN)
bot_bar(s, PURPLE)
brackets(s)
pgn(s, 28)

txt(s, "Summary", Inches(0.42), Inches(0.42), SW - Inches(0.84), Inches(0.72),
    sz=Pt(38), bold=True, color=WHITE)

# Summary table
rows = [
    ("BMS Modules",    "Dashboard, Digital Twin, AI Command, Energy, Maintenance,\nControl Panel, Security, HR Workforce, Emergency Simulation",    CYAN),
    ("Tech Stack",     "React 19 + Vite 8 (frontend)   ·   FastAPI + SQLAlchemy (backend)   ·   Three.js (3D)",                                     PURPLE),
    ("DevOps Applied", "Git branching   ·   Docker multi-stage   ·   GitHub Actions CI/CD   ·   Env config",                                         AMBER),
    ("DevOps Concepts","Plan → Code → Build → Test → Release → Deploy → Operate → Monitor",                                                          GREEN),
    ("Security",       "JWT HS256 tokens   ·   bcrypt passwords   ·   CORS per environment   ·   Protected routes",                                  RED),
    ("Future Scope",   "Kubernetes   ·   Terraform   ·   Prometheus/Grafana   ·   MQTT IoT   ·   GitOps",                                            TEAL),
]
for i, (k, v, col) in enumerate(rows):
    y = Inches(1.32) + i * Inches(0.96)
    box(s, Inches(0.42), y, Inches(2.4), Inches(0.88), fill=col)
    txt(s, k, Inches(0.42), y + Inches(0.2), Inches(2.4), Inches(0.5),
        sz=Pt(12), bold=True, color=DARK, align=PP_ALIGN.CENTER, font="Courier New")
    box(s, Inches(2.82), y, SW - Inches(3.24), Inches(0.88), fill=DARK2, line=col, lw=Pt(0.8))
    txt(s, v, Inches(2.98), y + Inches(0.12), SW - Inches(3.5), Inches(0.65),
        sz=Pt(12), color=LBLUE, wrap=True)

# Bottom thank you
box(s, Inches(0.42), Inches(7.08), SW - Inches(0.84), Inches(0.28), fill=CYAN)
txt(s, "Thank You  ·  NEXUS BMS  ·  DevOps Subject  ·  May 2026",
    Inches(0.42), Inches(7.1), SW - Inches(0.84), Inches(0.26),
    sz=Pt(11), bold=True, color=DARK, align=PP_ALIGN.CENTER, font="Courier New")


# ── Save ───────────────────────────────────────────────────────────────────────
out = "NEXUS_BMS_Complete_Presentation.pptx"
prs.save(out)
print(f"✓  Saved: {out}  ({len(prs.slides)} slides)")
