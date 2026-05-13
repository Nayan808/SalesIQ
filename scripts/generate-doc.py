from docx import Document
from docx.shared import Pt, RGBColor, Inches, Cm
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
import datetime

doc = Document()

# ── Page margins (narrow) ─────────────────────────────────────────────────────
section = doc.sections[0]
section.top_margin    = Cm(1.5)
section.bottom_margin = Cm(1.5)
section.left_margin   = Cm(2)
section.right_margin  = Cm(2)

def set_font(run, name="Calibri", size=11, bold=False, color=None):
    run.font.name  = name
    run.font.size  = Pt(size)
    run.font.bold  = bold
    if color:
        run.font.color.rgb = RGBColor(*color)

def heading(text, size=14, color=(63, 84, 186), space_before=8, space_after=4):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(space_before)
    p.paragraph_format.space_after  = Pt(space_after)
    r = p.add_run(text)
    set_font(r, size=size, bold=True, color=color)
    return p

def body(text, size=10, color=(30, 30, 30), space_after=3, bold=False):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after  = Pt(space_after)
    r = p.add_run(text)
    set_font(r, size=size, bold=bold, color=color)
    return p

def bullet(text, size=10):
    p = doc.add_paragraph(style="List Bullet")
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after  = Pt(2)
    r = p.add_run(text)
    set_font(r, size=size)
    return p

def add_shaded_table(rows_data, col_widths, header=None):
    cols = len(col_widths)
    total_rows = len(rows_data) + (1 if header else 0)
    table = doc.add_table(rows=total_rows, cols=cols)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.style = "Table Grid"

    row_idx = 0
    if header:
        for ci, h in enumerate(header):
            cell = table.rows[0].cells[ci]
            cell.width = Inches(col_widths[ci])
            p = cell.paragraphs[0]
            r = p.add_run(h)
            set_font(r, size=10, bold=True, color=(255,255,255))
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            # Dark blue background
            tc = cell._tc
            tcPr = tc.get_or_add_tcPr()
            shd = OxmlElement("w:shd")
            shd.set(qn("w:val"), "clear")
            shd.set(qn("w:color"), "auto")
            shd.set(qn("w:fill"), "3F54BA")
            tcPr.append(shd)
        row_idx = 1

    for i, row_data in enumerate(rows_data):
        fill = "EEF0FB" if i % 2 == 0 else "FFFFFF"
        for ci, val in enumerate(row_data):
            cell = table.rows[row_idx].cells[ci]
            cell.width = Inches(col_widths[ci])
            p = cell.paragraphs[0]
            r = p.add_run(str(val))
            set_font(r, size=10, bold=(ci == 0))
            tc = cell._tc
            tcPr = tc.get_or_add_tcPr()
            shd = OxmlElement("w:shd")
            shd.set(qn("w:val"), "clear")
            shd.set(qn("w:color"), "auto")
            shd.set(qn("w:fill"), fill)
            tcPr.append(shd)
        row_idx += 1
    return table

# ══════════════════════════════════════════════════════════════════════════════
# TITLE BLOCK
# ══════════════════════════════════════════════════════════════════════════════
p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
p.paragraph_format.space_after = Pt(2)
r = p.add_run("SalesIQ — Real-Time Sales & Inventory Analytics")
set_font(r, size=18, bold=True, color=(63, 84, 186))

p2 = doc.add_paragraph()
p2.alignment = WD_ALIGN_PARAGRAPH.CENTER
p2.paragraph_format.space_after = Pt(6)
r2 = p2.add_run(f"Project Brief  ·  Generated {datetime.date.today().strftime('%d %B %Y')}")
set_font(r2, size=9, color=(120, 120, 120))

# Divider
p3 = doc.add_paragraph("─" * 90)
p3.paragraph_format.space_after = Pt(4)
r3 = p3.runs[0]
set_font(r3, size=8, color=(63, 84, 186))

# ══════════════════════════════════════════════════════════════════════════════
# OVERVIEW
# ══════════════════════════════════════════════════════════════════════════════
heading("Overview", size=12)
body(
    "SalesIQ is a full-stack, cloud-deployed enterprise analytics platform that streams live Indian "
    "e-commerce sales data and renders rich, interactive dashboards in real time. Built entirely with "
    "Next.js 14 and deployed on Vercel, it requires no separate backend server.",
    size=10, space_after=4
)

# ══════════════════════════════════════════════════════════════════════════════
# TWO-COLUMN SECTION: Tech Stack | Key Features
# ══════════════════════════════════════════════════════════════════════════════
tbl = doc.add_table(rows=1, cols=2)
tbl.alignment = WD_TABLE_ALIGNMENT.CENTER

left  = tbl.rows[0].cells[0]
right = tbl.rows[0].cells[1]
left.width  = Inches(3.2)
right.width = Inches(3.2)

# Remove table borders
for cell in [left, right]:
    tc = cell._tc
    tcPr = tc.get_or_add_tcPr()
    tcBorders = OxmlElement("w:tcBorders")
    for side in ["top","left","bottom","right","insideH","insideV"]:
        b = OxmlElement(f"w:{side}")
        b.set(qn("w:val"), "none")
        tcBorders.append(b)
    tcPr.append(tcBorders)

def cell_heading(cell, text):
    p = cell.add_paragraph()
    p.paragraph_format.space_after = Pt(3)
    r = p.add_run(text)
    set_font(r, size=11, bold=True, color=(63, 84, 186))

def cell_bullet(cell, text):
    p = cell.add_paragraph()
    p.paragraph_format.left_indent = Pt(10)
    p.paragraph_format.space_after = Pt(2)
    r = p.add_run(f"• {text}")
    set_font(r, size=10)

cell_heading(left, "Tech Stack")
for item in [
    "Next.js 14 (App Router) + TypeScript",
    "NextAuth.js v4 — JWT session auth",
    "bcrypt (12-round) password hashing",
    "Zod — client & server validation",
    "Recharts — all chart components",
    "Tailwind CSS dark theme",
    "Vercel — serverless deployment",
]:
    cell_bullet(left, item)

cell_heading(right, "Key Features")
for item in [
    "Live data stream — polls every 2 seconds",
    "Instant load — 800 rows seeded on mount",
    "Dashboard 1: Revenue, Profit, Forecast",
    "Dashboard 2: Deep Insights & City data",
    "India regional heatmap (5 zones)",
    "Low-stock toast alerts",
    "User registration & login (JWT)",
]:
    cell_bullet(right, item)

doc.add_paragraph().paragraph_format.space_after = Pt(2)

# ══════════════════════════════════════════════════════════════════════════════
# DASHBOARDS
# ══════════════════════════════════════════════════════════════════════════════
heading("Dashboards", size=12)
add_shaded_table(
    rows_data=[
        ["Overview",      "/dashboard",          "KPIs · Sales & Profit chart · Segmentation · India Heatmap · Forecast · Live Feed · Category · Top Products"],
        ["Deep Insights", "/dashboard/insights", "Units Sold · Unique Customers · Profit Margin · Avg Discount · Revenue vs Profit · Segment Radar · City Performance · Discount Analysis"],
    ],
    col_widths=[1.2, 1.5, 4.0],
    header=["Tab", "URL", "Analytics Included"],
)
doc.add_paragraph().paragraph_format.space_after = Pt(4)

# ══════════════════════════════════════════════════════════════════════════════
# DEPLOYMENT
# ══════════════════════════════════════════════════════════════════════════════
heading("Deployment", size=12)
add_shaded_table(
    rows_data=[
        ["Live URL",       "https://large-delta.vercel.app"],
        ["Vercel Project", "large  (nayan808s-projects)"],
        ["Project ID",     "prj_XKEzPCLwIi7A6yiCZFszBiAgYHsb"],
        ["Org ID",         "team_87BjBtmXBCQX64ux9okxYHCh"],
        ["Build Command",  "npm run build"],
        ["Framework",      "Next.js (auto-detected)"],
    ],
    col_widths=[1.5, 5.2],
    header=["Property", "Value"],
)
doc.add_paragraph().paragraph_format.space_after = Pt(4)

# ══════════════════════════════════════════════════════════════════════════════
# USER CREDENTIALS
# ══════════════════════════════════════════════════════════════════════════════
heading("User Credentials", size=12)
add_shaded_table(
    rows_data=[
        ["Admin",  "admin@salesiq.com",  "Admin@1234",  "Pre-seeded in data/users.json"],
    ],
    col_widths=[1.0, 2.0, 1.5, 3.2],
    header=["Role", "Email", "Password", "Notes"],
)
body("  New users can self-register at /register. Passwords require ≥8 chars, uppercase, number, and special character.",
     size=9, color=(100,100,100), space_after=4)

# ══════════════════════════════════════════════════════════════════════════════
# ENV VARS
# ══════════════════════════════════════════════════════════════════════════════
heading("Environment Variables (Vercel)", size=12)
add_shaded_table(
    rows_data=[
        ["NEXTAUTH_SECRET", "Set in Vercel dashboard",               "Signs JWT tokens — keep secret"],
        ["NEXTAUTH_URL",    "https://large-delta.vercel.app",        "Base URL for NextAuth callbacks"],
    ],
    col_widths=[1.8, 2.5, 3.4],
    header=["Variable", "Value", "Purpose"],
)

# Footer
doc.add_paragraph().paragraph_format.space_after = Pt(6)
pf = doc.add_paragraph("─" * 90)
pf.paragraph_format.space_before = Pt(4)
rf = pf.runs[0]
set_font(rf, size=8, color=(63, 84, 186))

pfoot = doc.add_paragraph()
pfoot.alignment = WD_ALIGN_PARAGRAPH.CENTER
rfoot = pfoot.add_run("SalesIQ  ·  Confidential  ·  nayan@addinfi.com")
set_font(rfoot, size=8, color=(150, 150, 150))

doc.save("/home/nayan/Desktop/large/SalesIQ-App-Info.docx")
print("Done → SalesIQ-App-Info.docx")
