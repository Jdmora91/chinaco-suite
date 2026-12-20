from pathlib import Path
from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (BaseDocTemplate, PageTemplate, Frame, Paragraph,
    Spacer, Table, TableStyle, PageBreak, Image, KeepTogether)

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "output" / "pdf"
OUT.mkdir(parents=True, exist_ok=True)
LOGO = ROOT / "public" / "brand" / "chinaco-son-logo.png"
FONTS = Path(r"C:\Windows\Fonts")
pdfmetrics.registerFont(TTFont("Arial", str(FONTS / "arial.ttf")))
pdfmetrics.registerFont(TTFont("ArialB", str(FONTS / "arialbd.ttf")))

BURGUNDY = colors.HexColor("#751F24")
RED = colors.HexColor("#A32E31")
GOLD = colors.HexColor("#E5AC38")
GOLD_PALE = colors.HexColor("#FFF3D5")
CREAM = colors.HexColor("#FFF9EC")
INK = colors.HexColor("#1C2926")
MUTED = colors.HexColor("#64726E")
JADE = colors.HexColor("#176555")
LINE = colors.HexColor("#DFE3DE")
WHITE = colors.white

styles = {
    "title": ParagraphStyle("title", fontName="ArialB", fontSize=27, leading=31, textColor=INK, spaceAfter=5),
    "subtitle": ParagraphStyle("subtitle", fontName="Arial", fontSize=9.5, leading=14, textColor=MUTED),
    "section": ParagraphStyle("section", fontName="ArialB", fontSize=14, leading=17, textColor=BURGUNDY, spaceBefore=8, spaceAfter=6),
    "item": ParagraphStyle("item", fontName="ArialB", fontSize=10.2, leading=13, textColor=INK),
    "desc": ParagraphStyle("desc", fontName="Arial", fontSize=8.2, leading=11, textColor=MUTED),
    "price": ParagraphStyle("price", fontName="ArialB", fontSize=8.5, leading=11, textColor=BURGUNDY, alignment=2),
    "body": ParagraphStyle("body", fontName="Arial", fontSize=9.2, leading=13.5, textColor=INK, spaceAfter=7),
    "small": ParagraphStyle("small", fontName="Arial", fontSize=7.3, leading=10, textColor=MUTED),
    "recipe_title": ParagraphStyle("recipe_title", fontName="ArialB", fontSize=23, leading=27, textColor=INK, alignment=1),
    "recipe_label": ParagraphStyle("recipe_label", fontName="ArialB", fontSize=10, leading=12, textColor=BURGUNDY, spaceAfter=5),
    "ingredient": ParagraphStyle("ingredient", fontName="Arial", fontSize=9.5, leading=12.5, textColor=INK),
    "step": ParagraphStyle("step", fontName="Arial", fontSize=9.2, leading=13, textColor=INK),
    "guide_h1": ParagraphStyle("guide_h1", fontName="ArialB", fontSize=19, leading=23, textColor=BURGUNDY, spaceAfter=8),
    "guide_h2": ParagraphStyle("guide_h2", fontName="ArialB", fontSize=12, leading=15, textColor=JADE, spaceBefore=7, spaceAfter=5),
}

def P(text, style="body"):
    return Paragraph(text, styles[style])

def brand_header(canvas, doc, label="CHINACO-SON"):
    canvas.saveState()
    w, h = letter
    canvas.setFillColor(BURGUNDY)
    canvas.rect(0, h-18*mm, w, 18*mm, fill=1, stroke=0)
    if LOGO.exists():
        canvas.drawImage(str(LOGO), 14*mm, h-16*mm, width=28*mm, height=15*mm, preserveAspectRatio=True, mask='auto', anchor='c')
    canvas.setFont("ArialB", 8)
    canvas.setFillColor(GOLD)
    canvas.drawRightString(w-15*mm, h-10.5*mm, label)
    canvas.setFillColor(GOLD)
    canvas.rect(0, 0, w, 3*mm, fill=1, stroke=0)
    canvas.restoreState()

def footer(canvas, doc):
    brand_header(canvas, doc)
    canvas.saveState(); w, _ = letter
    canvas.setFont("Arial", 7); canvas.setFillColor(MUTED)
    canvas.drawCentredString(w/2, 7*mm, f"Chinaco-Son · Comida china y pollo crujiente · {doc.page}")
    canvas.restoreState()

def doc(path, on_page=footer, margins=(15,15,24,14)):
    l,r,t,b = [x*mm for x in margins]
    d = BaseDocTemplate(str(path), pagesize=letter, leftMargin=l, rightMargin=r, topMargin=t, bottomMargin=b)
    frame = Frame(l,b,letter[0]-l-r,letter[1]-t-b,id="main")
    d.addPageTemplates(PageTemplate(id="brand", frames=[frame], onPage=on_page))
    return d

def blank_prices(labels):
    return "  ·  ".join(f"{x}: ₡____________" for x in labels)

def item_row(name, desc, labels):
    data = [[P(name,"item"), P(blank_prices(labels),"price")], [P(desc,"desc"), ""]]
    t = Table(data, colWidths=[112*mm, 69*mm], hAlign="LEFT")
    t.setStyle(TableStyle([('SPAN',(0,1),(1,1)),('VALIGN',(0,0),(-1,-1),'TOP'),('LINEBELOW',(0,1),(-1,1),.35,LINE),('BOTTOMPADDING',(0,1),(-1,1),6),('TOPPADDING',(0,0),(-1,1),2)]))
    return t

def menu_cover(story, kicker, title, copy):
    story += [Spacer(1, 9*mm), P(kicker.upper(),"small"), P(title,"title"), P(copy,"subtitle"), Spacer(1,5*mm)]

def build_menu():
    path = OUT / "chinaco_son_menu_primera_etapa.pdf"
    d = doc(path)
    s=[]
    menu_cover(s,"Menú · Primera etapa","Comida china y pollo crujiente","Sabores conocidos, porciones claras y la firma de nuestras salsas Chinaco. Los espacios quedan listos para completar los precios finales.")
    s += [P("ARROCES AL WOK","section")]
    rice=[
      ("Arroz Especial Chinaco","La receta completa: carnes de la casa, camarones y chorizo chino."),
      ("Arroz Cantonés","Carnes de la casa, sin camarones ni chorizo chino."),
      ("Arroz con Camarones","Arroz al wok con una porción estándar de camarones."),
      ("Camarones con Arroz","Preparación premium con mayor cantidad de camarones y arroz al wok."),
      ("Arroz con Lechón","Arroz al wok preparado con lechón."),
      ("Arroz con Cerdo","Arroz al wok preparado con cerdo."),
      ("Arroz con Pollo","Arroz al wok preparado con pollo."),
      ("Arroz con Res","Arroz al wok preparado con res."),
      ("Arroz con Chorizo Chino","Arroz al wok preparado con chorizo chino."),
    ]
    for x in rice: s.append(item_row(x[0],x[1]+" Incluye Oro Chinaco.",["Personal","Medio","Entero"]))
    s += [PageBreak()]
    menu_cover(s,"Menú · Primera etapa","Chop suey y casados","Formatos fáciles de elegir, pensados para comer en el local o llevar.")
    s += [P("CHOP SUEY","section")]
    s.append(item_row("Chop Suey en Salsa Especial","Fideos, todas las carnes y vegetales en cortes grandes, con brócoli, zanahoria y salsa especial.",["Personal","Medio","Entero"]))
    s.append(item_row("Chop Suey Seco con Todo","Fideos salteados, proteínas y vegetales finamente rallados.",["Personal","Medio","Entero"]))
    s += [P("CASADOS CHINACO","section")]
    s.append(item_row("Casado Chino Tradicional","Mitad arroz cantonés, mitad chop suey y una porción de Oro Chinaco.",["Estándar"]))
    s.append(item_row("Casado Tico-Chino con Camarones Empanizados","Arroz cantonés personal, camarones empanizados, papas, ensalada y Oro Chinaco.",["Estándar"]))
    s.append(item_row("Casado Tico-Chino con Alitas","Arroz cantonés personal, alitas crujientes, papas, ensalada y Oro Chinaco.",["Estándar"]))
    s.append(item_row("Casado Tico-Chino con Bistec Encebollado","Arroz cantonés personal, bistec encebollado, papas, ensalada y Oro Chinaco.",["Estándar"]))
    s.append(item_row("Casado Tico-Chino con Pollo Frito","Arroz cantonés personal, pollo frito, papas, ensalada y Oro Chinaco.",["Estándar"]))
    s += [PageBreak()]
    menu_cover(s,"Menú · Primera etapa","Pollo crujiente y combos","Elija porción o conviértala en combo con acompañamiento y bebida personal de 355 ml.")
    s += [P("POLLO CRUJIENTE","section")]
    chicken=[
      ("Pollo Frito Chinaco","Piezas sazonadas y empanizadas. Consulte las combinaciones disponibles."),
      ("Pechuga de Pollo Frita","Pechuga crujiente preparada al momento."),
      ("Alitas Crujientes","Alitas fritas con una salsa Chinaco a elegir."),
      ("Deditos de Pollo","Tiras de pechuga empanizadas con una salsa Chinaco."),
      ("Popcorn Chicken","Bocados de pechuga crujiente con una salsa Chinaco."),
    ]
    for x in chicken: s.append(item_row(x[0],x[1],["Porción","Combo"]))
    s += [P("BOX PARA COMPARTIR","section")]
    s.append(item_row("Box Chinaco para Compartir","Arroz chino entero, 6 alitas, Oro Chinaco, una salsa para las alitas y 2 bebidas personales de 355 ml.",["Box"]))
    s += [PageBreak()]
    menu_cover(s,"Menú · Primera etapa","Acompañamientos, salsas y bebidas","Complete la orden con tamaños simples y sabores propios de Chinaco-Son.")
    s += [P("ACOMPAÑAMIENTOS","section")]
    for name,desc in [("Papas Fritas","Doradas y crujientes."),("Patacones","Tostones grandes preparados al momento."),("Ensalada Chinaco Cremosa","Repollo y zanahoria con aderezo cremoso."),("Pico de Gallo Chipotle","Tomate fresco, cebolla, culantro y chipotle.")]:
        s.append(item_row(name,desc,["Personal","Mediano","Familiar"]))
    s += [P("SALSAS CHINACO","section")]
    sauces="Oro Chinaco · Salsa del Gallo · BBQ Fuego Lento · Buffalo Roja · Miel Mostaza Dorada · Miel Brava"
    s.append(item_row("Salsa adicional",sauces,["Porción"]))
    s += [P("BEBIDAS","section")]
    s.append(item_row("Pepsi y sus productos","Sabores disponibles según inventario.",["355 ml","600 ml","3 L"]))
    s.append(item_row("Tropicales","Sabores disponibles según inventario.",["355 ml","600 ml","3 L"]))
    d.build(s)
    return path

recipes = [
 ("Oro Chinaco",[("Mayonesa",750),("Kétchup",90),("Agua",70),("Azúcar",35),("Vinagre de arroz",25),("Mantequilla sin sal derretida",15),("Paprika",5),("Ajo en polvo",4),("Cebolla en polvo",3),("Sal fina",3)],
  ["Colocar la mayonesa en un recipiente amplio y batir hasta que quede uniforme.","Agregar el kétchup, el azúcar, el vinagre de arroz y el agua. Batir hasta integrar por completo.","Incorporar la mantequilla derretida en hilo fino mientras se continúa batiendo.","Agregar paprika, ajo, cebolla y sal. Mezclar hasta obtener un color y una textura homogéneos.","Pasar a un recipiente limpio, tapar y refrigerar antes de servir."]),
 ("Salsa del Gallo",[("Mayonesa",650),("Kétchup",160),("Salsa inglesa",70),("Mostaza amarilla",45),("Jugo de limón",25),("Pimienta negra molida",15),("Ajo en polvo",8),("Paprika",5),("Sal fina",4),("Agua",18)],
  ["Batir la mayonesa y el kétchup hasta formar una base uniforme.","Añadir la mostaza, la salsa inglesa y el jugo de limón. Mezclar bien.","Incorporar pimienta negra, ajo, paprika y sal.","Agregar el agua poco a poco hasta conseguir una salsa cremosa que se adhiera al pollo.","Tapar y refrigerar antes de servir para que los sabores se integren."]),
 ("BBQ Fuego Lento",[("Kétchup",500),("Azúcar morena",170),("Vinagre de manzana",120),("Agua",90),("Salsa inglesa",45),("Mostaza amarilla",30),("Paprika ahumada",12),("Melaza",9),("Ajo en polvo",8),("Cebolla en polvo",8),("Sal fina",5),("Pimienta negra",3)],
  ["Colocar todos los ingredientes en una olla y mezclar en frío hasta disolver el azúcar.","Calentar a fuego medio, removiendo hasta que aparezcan burbujas suaves.","Bajar el fuego y cocinar de 12 a 15 minutos, mezclando con frecuencia para evitar que se pegue.","Retirar cuando la salsa cubra ligeramente la cuchara; espesará más al enfriar.","Enfriar, pasar a un recipiente limpio, tapar y refrigerar."]),
 ("Buffalo Roja",[("Salsa de chile estilo cayena",520),("Mantequilla sin sal",330),("Vinagre blanco",70),("Miel",35),("Salsa inglesa",20),("Ajo en polvo",8),("Paprika",5),("Sal fina",4),("Goma xantana",2),("Agua",6)],
  ["Calentar la salsa de chile, el vinagre, la miel, la salsa inglesa, el ajo, la paprika y la sal sin dejar hervir.","Retirar del fuego y agregar la mantequilla en cubos, batiendo hasta emulsionar.","Mezclar la goma xantana con el agua y añadirla en hilo fino mientras se bate.","Continuar batiendo hasta obtener una textura brillante y uniforme.","Usar tibia o enfriar rápidamente, tapar y refrigerar."]),
 ("Miel Mostaza Dorada",[("Mayonesa",450),("Miel",280),("Mostaza Dijon",170),("Mostaza amarilla",60),("Vinagre de manzana",25),("Jugo de limón",10),("Sal fina",3),("Ajo en polvo",2)],
  ["Colocar la mayonesa, la mostaza Dijon y la mostaza amarilla en un recipiente.","Batir hasta que no queden vetas de color.","Agregar la miel poco a poco y continuar batiendo.","Incorporar el vinagre, el limón, la sal y el ajo en polvo.","Mezclar hasta obtener una salsa lisa, tapar y refrigerar antes de servir."]),
 ("Miel Brava",[("Miel",700),("Salsa de chile estilo cayena",170),("Vinagre de manzana",70),("Mantequilla sin sal",40),("Chile seco en hojuelas",8),("Paprika",5),("Ajo en polvo",3),("Sal fina",2),("Goma xantana",2)],
  ["Calentar la miel, la salsa de chile y el vinagre a fuego bajo, sin dejar que hiervan con fuerza.","Agregar las hojuelas de chile, la paprika, el ajo y la sal. Mezclar durante 3 minutos.","Retirar del fuego e incorporar la mantequilla batiendo hasta emulsionar.","Espolvorear la goma xantana lentamente mientras se bate para evitar grumos.","Enfriar, pasar a un recipiente limpio, tapar y conservar refrigerada."]),
 ("Ensalada Chinaco Cremosa",[("Repollo blanco finamente picado",500),("Zanahoria rallada",150),("Cebolla finamente picada",50),("Mayonesa",180),("Azúcar",40),("Leche",30),("Vinagre blanco",25),("Jugo de limón",15),("Sal fina",5),("Pimienta negra",2),("Semilla de apio molida",3)],
  ["Mezclar el repollo, la zanahoria y la cebolla en un recipiente amplio.","En otro recipiente, batir mayonesa, azúcar, leche, vinagre y limón hasta que el azúcar se disuelva.","Agregar sal, pimienta y semilla de apio al aderezo.","Verter el aderezo sobre los vegetales y mezclar hasta cubrir de manera uniforme.","Tapar y refrigerar antes de servir para que se integren los sabores."]),
 ("Pico de Gallo Chipotle",[("Tomate firme sin semillas, en cubos",520),("Cebolla blanca en cubos finos",180),("Culantro fresco picado",60),("Chile jalapeño picado",50),("Chipotle en adobo picado",70),("Jugo de limón",90),("Ajo fresco rallado",10),("Sal fina",10),("Aceite vegetal",10)],
  ["Colocar el tomate, la cebolla, el culantro y el jalapeño en un recipiente amplio.","Mezclar aparte el chipotle, el jugo de limón, el ajo, la sal y el aceite.","Verter el aderezo de chipotle sobre los vegetales.","Mezclar con movimientos suaves para conservar la textura del tomate.","Tapar y refrigerar antes de servir."])
]

def recipe_page(name, ingredients, steps):
    elems=[Spacer(1,7*mm)]
    if LOGO.exists():
        im=Image(str(LOGO),width=42*mm,height=29*mm); im.hAlign='CENTER'; elems += [im,Spacer(1,2*mm)]
    elems += [P(name,"recipe_title"), Spacer(1,6*mm), P("INGREDIENTES · LOTE DE 1.000 g","recipe_label")]
    data=[[P(x,"ingredient"),P(f"{g} g","ingredient")] for x,g in ingredients]
    t=Table(data,colWidths=[133*mm,38*mm])
    t.setStyle(TableStyle([('GRID',(0,0),(-1,-1),.35,LINE),('BACKGROUND',(0,0),(-1,-1),colors.HexColor('#FBFCFA')),('ALIGN',(1,0),(1,-1),'RIGHT'),('VALIGN',(0,0),(-1,-1),'MIDDLE'),('LEFTPADDING',(0,0),(-1,-1),8),('RIGHTPADDING',(0,0),(-1,-1),8),('TOPPADDING',(0,0),(-1,-1),5),('BOTTOMPADDING',(0,0),(-1,-1),5)]))
    elems += [t,Spacer(1,7*mm),P("PROCEDIMIENTO","recipe_label")]
    stepdata=[]
    for i,x in enumerate(steps,1): stepdata.append([P(str(i),"item"),P(x,"step")])
    st=Table(stepdata,colWidths=[10*mm,161*mm])
    st.setStyle(TableStyle([('VALIGN',(0,0),(-1,-1),'TOP'),('BACKGROUND',(0,0),(0,-1),GOLD_PALE),('TEXTCOLOR',(0,0),(0,-1),BURGUNDY),('ALIGN',(0,0),(0,-1),'CENTER'),('BOX',(0,0),(-1,-1),.4,LINE),('INNERGRID',(0,0),(-1,-1),.3,LINE),('TOPPADDING',(0,0),(-1,-1),7),('BOTTOMPADDING',(0,0),(-1,-1),7),('LEFTPADDING',(0,0),(-1,-1),7),('RIGHTPADDING',(0,0),(-1,-1),7)]))
    elems.append(st)
    return elems

def recipe_footer(canvas,doc):
    canvas.saveState();w,h=letter
    canvas.setFillColor(BURGUNDY);canvas.rect(0,h-5*mm,w,5*mm,fill=1,stroke=0)
    canvas.setFillColor(GOLD);canvas.rect(0,0,w,3*mm,fill=1,stroke=0)
    canvas.setFont("ArialB",7);canvas.setFillColor(BURGUNDY);canvas.drawCentredString(w/2,7*mm,"RECETARIO CHINACO-SON · COMIDA CHINA Y POLLO CRUJIENTE")
    canvas.restoreState()

def build_recipes():
    path=OUT/"chinaco_son_recetario_salsas_y_ensaladas.pdf"; d=doc(path,recipe_footer,margins=(20,20,10,14)); s=[]
    for i,r in enumerate(recipes):
        s += recipe_page(*r)
        if i < len(recipes)-1: s.append(PageBreak())
    d.build(s);return path

def bullet(text): return P(f"<font color='#E5AC38'>■</font>  {text}","body")

def build_guide():
    path=OUT/"chinaco_son_guia_profesional_de_apertura.pdf";d=doc(path);s=[]
    menu_cover(s,"Plan de primera etapa","Guía profesional de apertura","Decisiones prácticas para convertir el concepto Chinaco-Son en una operación pequeña, repetible y preparada para crecer.")
    s += [P("1. Decisión estratégica","guide_h1"),P("El concepto es viable porque el menú visible es amplio, pero su producción comparte bases: arroz, proteínas, vegetales, empanizado y salsas. La ventaja se conserva solamente si las recetas, los pesos y la preparación previa son idénticos en cada turno."),
      P("Promesa de marca","guide_h2"),P("Chinaco-Son combina comida china cotidiana de alto reconocimiento con pollo crujiente y salsas propias. No necesita competir por la carta más extensa; debe competir por sabor constante, rapidez, limpieza y una experiencia fácil de recordar."),
      P("Producto diferenciador","guide_h2"),bullet("Cada arroz incluye una porción medida de Oro Chinaco."),bullet("Casado Chino Tradicional: mitad cantonés, mitad chop suey y Oro Chinaco."),bullet("Box Chinaco: arroz entero, 6 alitas, dos salsas y dos bebidas de 355 ml."),
      PageBreak(),P("2. Operación para dos personas","guide_h1"),P("Durante la apertura, el cocinero lidera wok, freidoras, calidad y producción. El propietario recibe pedidos, cobra, empaca, entrega, repone bebidas y controla caja. La tercera persona por horas debe concentrarse en los picos, cuando una sola persona no puede vender, empacar y atender mensajería al mismo tiempo."),
      P("El cuello de botella real","guide_h2"),P("Alitas, pollo, deditos, popcorn, papas y patacones compiten por las freidoras. Antes de abrir se debe simular una tanda con varios pedidos y medir cuántas órdenes completas salen en quince minutos. La capacidad de fritura, no el número de nombres del menú, determinará el máximo de ventas."),
      P("Preparación diaria mínima","guide_h2"),bullet("Arroz base y proteínas porcionados."),bullet("Vegetales grandes para chop suey en salsa y vegetales rallados para el seco."),bullet("Salsas en vasos medidos; una incluida y adicionales cobradas."),bullet("Empanizado, ensaladas y empaques ubicados en orden de armado."),
      PageBreak(),P("3. Recetas, porciones y costos","guide_h1"),P("Antes de fijar precios, cada plato requiere una ficha con peso comprado, rendimiento limpio, rendimiento cocido, gramos por porción, empaque y merma. Personal, medio y entero deben corresponder a recipientes definidos, no a estimaciones visuales."),
      P("Costo completo","guide_h2"),bullet("Ingredientes y merma."),bullet("Aceite absorbido y pérdida por filtrado."),bullet("Salsa, envase, bolsa, servilleta y cubiertos."),bullet("Comisiones, descuentos y forma de pago."),bullet("Contribución del platillo a salarios, alquiler, servicios e impuestos."),
      P("Prueba necesaria","guide_h2"),P("Realice una semana de producción medida con el jefe de cocina. El precio solo debe imprimirse cuando el rendimiento y el costo por porción hayan sido comprobados. El software puede calcular, pero la balanza y la receta determinan si el dato es verdadero."),
      PageBreak(),P("4. Apertura controlada","guide_h1"),bullet("Día 1: degustación interna y corrección de recetas."),bullet("Días 2 y 3: simulación con pedidos simultáneos y tiempos de entrega."),bullet("Días 4 a 7: apertura suave con producción limitada."),bullet("Semana 2: retirar lo que no se vende, ajustar porciones y definir precios finales."),
      P("Indicadores que sí importan","guide_h2"),bullet("Ventas y órdenes por hora."),bullet("Ticket promedio."),bullet("Costo y margen por producto."),bullet("Tiempo desde cobro hasta entrega."),bullet("Desperdicio por ingrediente y devoluciones."),bullet("Diferencia de caja e inventario crítico."),
      P("Empaque","guide_h2"),P("Pruebe el pollo, papas y patacones después de 20 y 30 minutos empacados. La ventilación evita condensación; las salsas deben viajar separadas y los recipientes de chop suey deben resistir calor y líquido."),
      PageBreak(),P("5. Personas y proveedores","guide_h1"),P("La relación con el cocinero debe documentar puesto, jornada, remuneración, decisiones de cocina, responsabilidades de inventario y el camino para convertirse en jefe de cocina. Formalizarlo protege la confianza y facilita entrenar futuras sedes."),
      P("Abastecimiento","guide_h2"),P("Defina proveedor principal y alternativo para pollo, camarón, arroz, aceite, vegetales, empaques, bebidas y gas. Registre mínimos de compra, días de entrega, crédito, devolución y precio vigente."),
      P("Acuerdo con Pepsi","guide_h2"),P("Confirme por escrito préstamo y mantenimiento de cámara fría, exclusividad, volumen mínimo, productos autorizados, reposición y condiciones para devolver el equipo."),
      PageBreak(),P("6. Legalidad y administración","guide_h1"),P("Mantenga una carpeta física y digital con permiso sanitario, patente, acreditaciones de manipulación de alimentos, inscripción tributaria, facturación electrónica, documentación laboral, CCSS, seguro de riesgos del trabajo, contratos, control de plagas y respaldos de compras y ventas."),
      P("Fuentes oficiales para confirmar requisitos","guide_h2"),P("Ministerio de Salud: https://ministeriodesalud.go.cr/"),P("Ministerio de Hacienda: https://www.hacienda.go.cr/"),P("CCSS: https://www.ccss.sa.cr/"),P("INS Riesgos del Trabajo: https://www.grupoins.com/"),P("Municipalidad de Osa: confirmar patente, uso de suelo y requisitos locales aplicables."),
      PageBreak(),P("7. Chinaco Suite: demo y ruta futura","guide_h1"),P("El demo se organiza en tres perfiles sin contraseña: Ventas, Chef y Administrador. Su propósito actual es validar las pantallas y el flujo diario, no operar información fiscal real."),
      P("Ventas","guide_h2"),P("Productos, tamaños, orden, cobro, efectivo recibido, vuelto, tiquete, órdenes y caja."),P("Chef","guide_h2"),P("Existencias en kg o unidades, mínimos, recetas, rendimiento, costos, solicitudes y proveedores."),P("Administrador","guide_h2"),P("Ventas, caja, inventario, compras, proveedores, gastos, inversión, reportes y equipo."),P("Antes de producción","guide_h2"),P("Agregar base de datos, autenticación, permisos, bitácora de cambios, respaldos, facturación electrónica, impresora, pruebas y recuperación ante fallos. El control manual de temperaturas queda fuera del SaaS por decisión operativa."),
      PageBreak(),P("8. Plan de crecimiento","guide_h1"),P("La segunda sede no debe abrirse porque la primera tenga días de ventas altas. Debe abrirse cuando otra persona pueda producir el mismo sabor, cerrar caja, controlar inventario y resolver un turno sin depender del fundador."),
      P("Criterios de preparación para escalar","guide_h2"),bullet("Recetas y porciones estables."),bullet("Tres meses consecutivos con información financiera confiable."),bullet("Jefe de cocina capaz de entrenar."),bullet("Proveedores alternativos probados."),bullet("Manual de apertura, cierre, compras y servicio."),bullet("Marca registrada y activos gráficos controlados."),
      P("Conclusión","guide_h2"),P("Chinaco-Son tiene una idea comercial clara: comida conocida, una firma propia en salsas y formatos fáciles de vender. El éxito dependerá de hacer pocas cosas con precisión, medirlas desde el primer día y convertir el conocimiento del cocinero en un sistema que pueda enseñarse.")]
    d.build(s);return path

if __name__ == "__main__":
    for p in (build_menu(), build_recipes(), build_guide()): print(p)
