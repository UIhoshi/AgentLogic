---
name: office-pro-suite
description: Professional engineering and QA suite for Word (.docx), Excel (.xlsx), PowerPoint (.pptx), and PDF (.pdf) documents. Triggered automatically whenever creating, editing, formatting, auditing, or converting .docx, .xlsx, .pptx, or .pdf files.
---

# Office Professional Design & QA Suite (`office-pro-suite`)

Combines AgentLogic's first-party document engineering and QA rules for `.docx`, `.xlsx`, `.pptx`, and `.pdf` with **OpenAI Skills PDF Workflow** (`openai/skills` `pdf` — `Apache-2.0`) and **OfficeCLI** (`iOfficeAI/OfficeCLI`, Module 50): **lock formula integrity, XML correctness, and rendered visual inspection (`@hard`), while keeping fonts, color palettes, slide layouts, and bullet density free for modern editorial craft (`@catalyst`).**

## 1. Automatic Activation

Activate automatically whenever creating, editing, styling, auditing, or converting **Word (`.docx`)**, **Excel (`.xlsx`)**, **PowerPoint (`.pptx`)**, or **PDF (`.pdf`)** files.

---

## 2. Excel (`.xlsx`) — Formula Integrity & Tie-Out QA (`@hard`)

1. **Zero Hardcoded Calculated Values**: Every total, subtotal, growth rate, KPI, variance, and projection MUST use live Excel formulas (`SUM`, `AVERAGE`, `INDEX/MATCH`, `XLOOKUP`, `SUMIFS`, `IFERROR`)—never static pre-calculated numbers pasted from scripts.
2. **Zero Formula Errors & Truncation**: Verify zero `#REF!`, `#DIV/0!`, `#VALUE!`, `#NAME?`, or `#N/A` errors, and size columns with safety padding so `###` never appears.
3. **Financial Model Tie-Out**: For multi-tab financial models, include explicit check rows (e.g., Balance Sheet `Assets - (Liabilities + Equity) = 0`, Cash Flow ending cash = Balance Sheet cash, consistent sign conventions and unit headers).
4. **Conventions (Light Default)**: Conventional financial color-coding (blue inputs, black same-sheet formulas, green cross-sheet links) is recommended for IB/financial models, not forced on general trackers.

---

## 3. Word (`.docx`) — Structure & Redline Integrity (`@hard`)

1. **Semantic Styles**: Use named styles (`Title`, `Heading 1/2/3`, `Body Text`, `Caption`) with `keep_with_next` on headings to prevent orphan headings.
2. **Tracked Changes Preservation**: When redlining contracts or reviewed documents, generate/preserve proper `<w:ins>` / `<w:del>` tracked-change XML nodes and margin comments (`<w:comment>`).
3. **Tables & Layout**: Ensure numeric alignment, readable padding, and clean page margins without awkward splits.

---

## 4. PowerPoint (`.pptx`) — Clarity & Bounding-Box Hygiene (`@hard`)

1. **Explicit Geometry**: Calculate bounding boxes (`x`, `y`, `w`, `h`) within safe margins (default `16:9` widescreen unless specified) so text and shapes never clip, overflow, or collide with footers.
2. **Data Integrity**: Keep chart numbers consistent with slide titles, units, denominators, and source citations.
3. **Creative Freedom (`@catalyst`)**: Fonts, color count, bullet length, and slide layout sequencing are completely free—prioritize modern executive/keynote clarity and visual rhythm over rigid legacy templates.

---

## 5. PDF (`.pdf`) & Mandatory Rendered Visual QA (`@hard`)

1. **Tooling Selection**: Prefer `reportlab` or HTML/CSS-to-PDF (`weasyprint` / headless browser print CSS with `@page`) for publication PDFs; `pdfplumber` / `pypdf` for extraction.
2. **Never Ship Unrendered Documents**: Render key pages/slides of any generated `.pdf`, `.pptx`, or `.docx` to PNG (e.g., `pdftoppm -png -r 150` or LibreOffice export) and visually inspect via `read_file` to confirm zero overlapping elements, clipped tables, orphan headings, or broken glyphs.

---

## 6. Verification Closure

Before claiming completion:
1. Verify document structure (sheet names, live formula cells, slide/page count, zero error tokens).
2. Complete rendered visual inspection via PNG + `read_file` whenever rendering tools (`pdftoppm`, LibreOffice, browser print) are available.
