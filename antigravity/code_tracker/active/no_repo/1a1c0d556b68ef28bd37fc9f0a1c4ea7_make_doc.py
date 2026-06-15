™#!/usr/bin/env python3
"""
Script to generate a Word document from the README
"""
import pathlib
import sys

try:
    from docx import Document
    from docx.shared import Pt
except ImportError:
    print("Error: python-docx not installed. Run: pip install python-docx")
    sys.exit(1)

MARKDOWN_FILE = pathlib.Path(__file__).parents[1] / "README.md"

def md_to_docx(md: str, out_path: pathlib.Path):
    """Convert markdown to Word document"""
    doc = Document()
    in_code_block = False
    
    for line in md.splitlines():
        stripped = line.strip()
        
        if stripped.startswith('```'):
            in_code_block = not in_code_block
            continue
        
        if in_code_block:
            p = doc.add_paragraph(line)
            p.style = 'List Bullet'
            continue
        
        if stripped.startswith('#'):
            level = min(stripped.count('#'), 3)
            text = stripped.lstrip('#').strip()
            doc.add_heading(text, level=level)
        elif stripped == '':
            doc.add_paragraph()
        else:
            p = doc.add_paragraph(stripped)
            p.paragraph_format.space_after = Pt(6)
    
    doc.save(out_path)

if __name__ == "__main__":
    if not MARKDOWN_FILE.exists():
        sys.exit(f"README.md not found at {MARKDOWN_FILE}")
    
    md = MARKDOWN_FILE.read_text(encoding="utf-8")
    out = pathlib.Path.cwd() / "Crypto_Trading_Bot_Guide.docx"
    md_to_docx(md, out)
    print(f"âœ… Document created â†’ {out}")
™*cascade0821file:///d:/project/crypto-bot/scripts/make_doc.py