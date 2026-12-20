from pathlib import Path
import pdfplumber
from pypdf import PdfReader

root = Path('output/pdf')
expected = {
    'chinaco_son_menu_primera_etapa.pdf': 4,
    'chinaco_son_recetario_salsas_y_ensaladas.pdf': 8,
    'chinaco_son_guia_profesional_de_apertura.pdf': 8,
}
for name, pages in expected.items():
    path = root / name
    assert path.exists() and path.stat().st_size > 20_000, name
    assert len(PdfReader(path).pages) == pages, name
    with pdfplumber.open(path) as pdf:
        text = '\n'.join((p.extract_text() or '') for p in pdf.pages)
        assert all((p.extract_text() or '').strip() for p in pdf.pages), name
    assert 'chopsouey' not in text.lower(), name
    assert 'honey musterd' not in text.lower(), name
    print(name, pages, 'pages', len(text), 'characters')

menu = (root / 'chinaco_son_menu_primera_etapa.pdf')
with pdfplumber.open(menu) as pdf:
    text='\n'.join(p.extract_text() or '' for p in pdf.pages).lower()
for forbidden in ('batido', 'chuleta', 'próximamente'):
    assert forbidden not in text, forbidden
for required in ('casado chino tradicional', 'box chinaco para compartir', 'oro chinaco', '355 ml', '3 l'):
    assert required in text, required

recipe = root / 'chinaco_son_recetario_salsas_y_ensaladas.pdf'
with pdfplumber.open(recipe) as pdf:
    text='\n'.join(p.extract_text() or '' for p in pdf.pages).lower()
for required in ('oro chinaco','salsa del gallo','bbq fuego lento','buffalo roja','miel mostaza dorada','miel brava','ensalada chinaco cremosa','pico de gallo chipotle'):
    assert required in text, required
print('Final PDF QA passed')
