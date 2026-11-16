"""Build the Italian A4 product brochure without modifying the website.

Run: python scripts/build-nextsphere-brochure.py
Output: generated-artifacts/nextsphere-brochure/
"""
from pathlib import Path
import json
import subprocess
import urllib.request

import pymupdf as fitz

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "generated-artifacts/nextsphere-brochure"
OUT.mkdir(parents=True, exist_ok=True)
ASSETS = ROOT / "artifacts/nextsphere-site/src/assets"
FONTS = {
    "Inter": "https://fonts.gstatic.com/s/inter/v20/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuLyfMZg.ttf",
    "InterSemi": "https://fonts.gstatic.com/s/inter/v20/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuGKYMZg.ttf",
    "Montserrat": "https://fonts.gstatic.com/s/montserrat/v31/JTUHjIg1_i6t8kCHKm4532VJOt5-QNFgpCuM70w-.ttf",
}
for name, url in FONTS.items():
    path = OUT / f"{name}.ttf"
    if not path.exists():
        urllib.request.urlretrieve(url, path)
FONT_METRICS = {
    name: fitz.Font(fontfile=str(OUT/f"{name}.ttf")) for name in FONTS
}

# Reuse the site's existing image and logo, cropping transparent logo margins.
subprocess.run(
    ["node", "-e", """
const {createRequire} = require('node:module');
const req = createRequire(process.cwd() + '/scripts/package.json');
const {createCanvas,loadImage} = req('@napi-rs/canvas');
const fs = require('node:fs');
(async () => {
  const out = process.argv[1], assets = process.argv[2];
  for (const n of ['logo-light','logo-dark','hero-warm-bedroom']) {
    const im = await loadImage(assets+'/'+n+(n.startsWith('logo')?'.png':'.webp'));
    const c=createCanvas(im.width,im.height), x=c.getContext('2d');
    x.drawImage(im,0,0);
    let left=0,top=0,right=im.width,bottom=im.height;
    if(n.startsWith('logo')) {
      const d=x.getImageData(0,0,c.width,c.height).data;
      left=c.width;top=c.height;right=0;bottom=0;
      for(let y=0;y<c.height;y++) for(let xx=0;xx<c.width;xx++) {
        if(d[(y*c.width+xx)*4+3]>10) {
          left=Math.min(left,xx);top=Math.min(top,y);
          right=Math.max(right,xx+1);bottom=Math.max(bottom,y+1);
        }
      }
    }
    const dest=createCanvas(n.startsWith('logo')?1000:1500,
      Math.round((bottom-top)/(right-left)*(n.startsWith('logo')?1000:1500)));
    dest.getContext('2d').drawImage(c,left,top,right-left,bottom-top,0,0,dest.width,dest.height);
    fs.writeFileSync(out+'/'+n+'.png',dest.toBuffer('image/png'));
  }
})().catch(e=>{console.error(e);process.exit(1)});
""", str(OUT), str(ASSETS)],
    cwd=ROOT,
    check=True,
)

W, H = fitz.paper_size("a4")
INK = "#0D0D0D"
GOLD = "#DEB67D"
BODY = "#50535A"
PALE = "#F7F4EF"
WHITE = "#FFFFFF"
LINE = "#E7E2D9"


def color(value):
    return tuple(int(value[i:i+2], 16)/255 for i in (1, 3, 5))


doc = fitz.open()
checks = []


def box(p, x, y, w, h, fill, stroke=None, radius=0):
    rect = fitz.Rect(x, y, x+w, y+h)
    p.draw_rect(rect, color=color(stroke) if stroke else None,
                fill=color(fill), width=0.7, radius=radius or None)


def text(p, x, y, w, h, content, size=11, font="Inter",
         fill=BODY, leading=1.5, align=0):
    rect = fitz.Rect(x, y, x+w, y+h)
    metrics = FONT_METRICS[font]
    lines = []
    for paragraph in content.split("\n"):
        line = ""
        for word in paragraph.split():
            candidate = f"{line} {word}".strip()
            if metrics.text_length(candidate, fontsize=size) > w and line:
                lines.append(line)
                line = word
            else:
                line = candidate
        lines.append(line)
    actual_h = (len(lines)-1)*size*leading + size*(metrics.ascender-metrics.descender)
    if actual_h > h+0.1:
        raise ValueError(f"Text overflow: page {p.number+1}, {content[:80]!r}: {actual_h} > {h}")
    for index, line in enumerate(lines):
        width = metrics.text_length(line, fontsize=size)
        if width > w+0.1:
            raise ValueError(f"Word exceeds column: {line}")
        offset = (w-width)/2 if align == 1 else w-width if align == 2 else 0
        p.insert_text((x+offset, y+size*metrics.ascender+index*size*leading),
                      line, fontsize=size, fontname=font, color=color(fill))
    checks.append({"page": p.number+1, "text": content, "box": list(rect)})


def rule(p, y, dark=False):
    p.draw_line((44, y), (W-44, y),
                color=color("#35302A" if dark else LINE), width=0.7)


def page(section, number, dark=False):
    p = doc.new_page(width=W, height=H)
    for font in FONTS:
        p.insert_font(fontname=font, fontfile=str(OUT/f"{font}.ttf"))
    box(p, 0, 0, W, H, INK if dark else WHITE)
    logo = OUT / ("logo-light.png" if dark else "logo-dark.png")
    pix = fitz.Pixmap(str(logo))
    logo_h = 130*pix.height/pix.width
    p.insert_image(fitz.Rect(44, 35, 174, 35+logo_h), filename=str(logo))
    text(p, 310, 43, W-354, 20, "PRESENTAZIONE DEL SERVIZIO",
         size=7.3, font="InterSemi", fill=GOLD if dark else BODY, align=2)
    rule(p, 91, dark)
    rule(p, H-49, dark)
    text(p, 44, H-33, 280, 16, "nextsphere.it  /  " + section,
         size=8, fill="#BDB7AF" if dark else BODY)
    text(p, W-100, H-33, 56, 16, f"{number:02d} / 04",
         size=8, fill=GOLD if dark else BODY, align=2)
    p.insert_link({"kind": fitz.LINK_URI, "from": fitz.Rect(44,H-37,112,H-16),
                   "uri": "https://www.nextsphere.it/"})
    return p


def label(p, y, content, dark=False):
    text(p, 44, y, W-88, 20, content, size=9, font="InterSemi",
         fill=GOLD if dark else "#8C6632")


# 01 — Cover: actual brand photography, no fabricated endorsements.
p = page("Il concierge digitale", 1, True)
label(p, 119, "IL CONCIERGE AI PER LA TUA STRUTTURA", True)
text(p, 42, 155, W-80, 151, "Ore risparmiate.\nOspiti felici.\nSempre.",
     size=36, font="Montserrat", fill=WHITE, leading=1.17)
text(p, 44, 318, 489, 65,
     "NextSphere risponde alle domande ricorrenti degli ospiti di B&B, "
     "case vacanza e appartamenti: via QR code, in più lingue, 24 ore su 24.",
     size=12.2, fill="#DED8CF", leading=1.55)
# Crop photo to the wide frame without stretching.
photo_image = fitz.open(str(OUT/"hero-warm-bedroom.png"))
photo = fitz.open("pdf", photo_image.convert_to_pdf())
target = fitz.Rect(44, 409, W-44, 635)
source = photo[0].rect
crop_h = source.width * target.height / target.width
photo[0].set_cropbox(fitz.Rect(0, (source.height-crop_h)/2,
                              source.width, (source.height+crop_h)/2))
pix = photo[0].get_pixmap()
p.insert_image(target, pixmap=pix)
for x, title, subtitle in [
    (44, "24/7", "Risposte, anche quando non ci sei"),
    (220, "30+", "Lingue supportate"),
    (396, "0 app", "Da scaricare per gli ospiti"),
]:
    text(p, x, 670, 158, 42, title, size=25, font="Montserrat", fill=GOLD)
    text(p, x, 714, 147, 36, subtitle, size=9, fill="#DED8CF", leading=1.4)

# 02 — Full onboarding and guest journey, illustrated not a fake screenshot.
p = page("Come funziona", 2)
label(p, 116, "DALLE TUE INFORMAZIONI ALLE SUE RISPOSTE")
text(p, 42, 148, 510, 80, "Tu conosci la struttura.\nNextSphere la racconta agli ospiti.",
     size=24, font="Montserrat", fill=INK, leading=1.27)
steps = [
    ("01", "Configura il tuo assistente",
     "La procedura guidata ti aiuta a inserire le informazioni della struttura: "
     "orari, regole, servizi e consigli. Non servono competenze tecniche."),
    ("02", "Metti a disposizione il QR code",
     "Dopo la configurazione, il QR code è pronto per essere stampato e "
     "posizionato nella struttura. L’ospite lo inquadra con lo smartphone."),
    ("03", "Lascia che gli ospiti chiedano",
     "La chat si apre nel browser, senza installare un’app. L’assistente "
     "riconosce la lingua e risponde alle domande, anche di notte."),
]
for i, (num, title, desc) in enumerate(steps):
    y = 254 + i*88
    box(p, 44, y, 40, 36, PALE, radius=0.15)
    text(p, 44, y+7, 40, 25, num, size=13, font="Montserrat", fill="#8C6632", align=1)
    text(p, 101, y, 447, 27, title, size=13, font="InterSemi", fill=INK)
    text(p, 101, y+29, 447, 52, desc, size=10, leading=1.5)
box(p, 44, 541, W-88, 207, PALE, radius=0.04)
text(p, 62, 558, W-124, 18, "UN ESEMPIO CONCRETO", size=8, font="InterSemi", fill="#8C6632")
text(p, 62, 589, 204, 25, "L’informazione dell’host", size=11, font="InterSemi", fill=INK)
text(p, 62, 622, 195, 60, "«Il check-in è disponibile\ndalle 15:00 alle 20:00.»",
     size=11, fill=BODY)
p.draw_line((282, 590), (282, 716), color=color(LINE), width=1)
text(p, 303, 589, 218, 24, "La conversazione con l’ospite", size=10.6, font="InterSemi", fill=INK)
text(p, 303, 622, 218, 30, "«A che ora posso arrivare?»", size=10)
text(p, 303, 661, 218, 48, "«Puoi effettuare il check-in\ndalle 15:00 alle 20:00.»", size=10.5, font="InterSemi", fill=INK)
text(p, 62, 722, W-124, 17, "Esempio illustrativo basato su informazioni configurate dall’host.", size=7.5)

# 03 — All public core features and all ten guide-information categories.
p = page("Funzioni e contenuti", 3)
label(p, 116, "UNA GUIDA DIGITALE CHE CONVERSA")
text(p, 42, 149, W-84, 77, "Le informazioni giuste.\nNel momento in cui servono.",
     size=25, font="Montserrat", fill=INK, leading=1.25)
features = [
    ("Assistenza 24 ore su 24", "Risposte alle domande ricorrenti, anche quando l’host non può rispondere."),
    ("Conversazioni multilingue", "Riconoscimento automatico della lingua dell’ospite e supporto a oltre 30 lingue."),
    ("Contenuti personalizzabili", "Regole, istruzioni e raccomandazioni basate sulle informazioni della tua struttura."),
    ("Informazioni aggiornabili", "Puoi modificare in qualsiasi momento password Wi-Fi, orari, regole e consigli."),
    ("Accesso immediato via QR", "QR code pronto dopo la configurazione e chat nel browser, senza app per l’ospite."),
    ("Il contatto umano resta", "Non inventa le risposte che non conosce. Su richiesta dell’ospite, fornisce i contatti dell’host."),
]
colw = (W-106)/2
for i, (title, desc) in enumerate(features):
    x, y = 44+(i%2)*(colw+18), 253+(i//2)*112
    box(p, x, y, colw, 98, PALE, radius=0.05)
    box(p, x+15, y+16, 22, 2, GOLD)
    text(p, x+15, y+29, colw-30, 23, title, size=10.6, font="InterSemi", fill=INK)
    text(p, x+15, y+54, colw-30, 42, desc, size=9.1, leading=1.35)
text(p, 44, 605, W-88, 28, "Cosa puoi mettere a disposizione", size=15, font="Montserrat", fill=INK)
topics = [
    ("Wi-Fi e connessione", "Check-in e check-out"),
    ("Regole della casa", "Elettrodomestici e impianti"),
    ("Parcheggio", "Trasporti e collegamenti"),
    ("Ristoranti e bar consigliati", "Supermercati e negozi vicini"),
    ("Attività e attrazioni locali", "Numeri di emergenza e contatti host"),
]
for i, row in enumerate(topics):
    y = 647+i*24
    for j, content in enumerate(row):
        x = 44+j*(colw+18)
        box(p, x, y+5, 3, 3, GOLD)
        text(p, x+12, y, colw-12, 22, content, size=9.2)

# 04 — Value, scope boundaries, genuine offer and clickable contact details.
p = page("Per iniziare", 4, True)
label(p, 116, "PIÙ TEMPO PER LA TUA ACCOGLIENZA", True)
text(p, 42, 151, W-84, 83, "Meno messaggi ripetitivi.\nPiù attenzione agli ospiti.",
     size=25, font="Montserrat", fill=WHITE, leading=1.25)
text(p, 44, 249, W-88, 70,
     "Pensato per host e gestori di B&B, case vacanza, appartamenti e piccole "
     "strutture ricettive. NextSphere affianca l’host nella comunicazione "
     "quotidiana: non sostituisce la relazione con l’ospite.",
     size=11, fill="#DED8CF", leading=1.5)
box(p, 44, 342, W-88, 247, PALE, radius=0.035)
text(p, 65, 362, W-130, 22, "PROVALO NELLA TUA STRUTTURA", size=9, font="InterSemi", fill="#8C6632")
text(p, 65, 394, W-130, 40, "14 giorni di prova gratuita", size=22, font="Montserrat", fill=INK)
text(p, 65, 436, W-130, 23, "Nessuna carta di credito richiesta. Tutte le funzioni incluse.", size=10)
text(p, 65, 475, 213, 28, "€6,49 / mese", size=22, font="Montserrat", fill=INK)
text(p, 65, 508, 213, 25, "per struttura · offerta promozionale", size=9)
text(p, 321, 477, 200, 20, "Prezzo standard: €9,99/mese", size=10, font="InterSemi", fill=INK)
text(p, 321, 504, 200, 43, "Puoi sospendere o annullare\nin qualsiasi momento.", size=9.4)
text(p, 65, 550, W-130, 30,
     "Attiva il tuo primo abbonamento durante l’offerta e mantieni €6,49/mese per sempre.",
     size=9.3, fill=BODY, leading=1.4)
text(p, 44, 608, W-88, 30, "Scopri il servizio e guarda la demo", size=15, font="Montserrat", fill=WHITE)
box(p, 44, 654, W-88, 45, GOLD, radius=0.12)
text(p, 55, 667, W-110, 27, "www.nextsphere.it", size=15, font="InterSemi", fill=INK, align=1)
p.insert_link({"kind": fitz.LINK_URI, "from": fitz.Rect(44,654,W-44,699),
               "uri": "https://www.nextsphere.it/"})
text(p, 44, 717, W-88, 24, "Per informazioni: info@nextsphere.it", size=10.5, fill="#DED8CF", align=1)
p.insert_link({"kind": fitz.LINK_URI, "from": fitz.Rect(150,714,W-150,740),
               "uri": "mailto:info@nextsphere.it"})
text(p, 44, 754, W-88, 25,
     "Offerta riportata al momento della preparazione. Condizioni aggiornate sul sito.",
     size=7.3, fill="#BDB7AF", align=1)

doc.set_metadata({
    "title": "NextSphere — Il concierge digitale per la tua struttura",
    "author": "NextSphere",
    "subject": "Presentazione del servizio, funzionamento e funzionalità",
    "keywords": "NextSphere, concierge digitale, B&B, case vacanza, ospiti, QR code",
})
pdf = OUT / "NextSphere-Presentazione-Servizio.pdf"
doc.save(str(pdf), garbage=4, deflate=True)

email = """NextSphere — descrizione breve per email

NextSphere è un concierge digitale basato sull’intelligenza artificiale, pensato per B&B, case vacanza e appartamenti turistici. L’host configura le informazioni della struttura e mette a disposizione un QR code: gli ospiti lo scansionano e accedono a una chat, senza scaricare app, per ricevere risposte 24 ore su 24 in oltre 30 lingue. L’assistente aiuta a trovare informazioni su Wi-Fi, check-in e check-out, regole della casa, servizi e consigli locali. I contenuti sono personalizzabili e aggiornabili; NextSphere non inventa risposte che non conosce e, quando l’ospite lo richiede, fornisce i contatti dell’host. L’obiettivo è ridurre le richieste ripetitive e lasciare più tempo alla cura dell’accoglienza.

In allegato trovate una presentazione del servizio e delle sue funzionalità.

Sito: https://www.nextsphere.it/
"""
(OUT/"NextSphere-Descrizione-Email.txt").write_text(email)
(OUT/"layout-checks.json").write_text(json.dumps(checks, ensure_ascii=False, indent=2))
for i, pg in enumerate(doc):
    pg.get_pixmap(matrix=fitz.Matrix(1.3,1.3)).save(str(OUT/f"pagina-{i+1}.png"))
print(f"Created {pdf.relative_to(ROOT)} ({pdf.stat().st_size:,} bytes)")
print(f"Validated {len(checks)} text boxes across {len(doc)} A4 portrait pages.")
