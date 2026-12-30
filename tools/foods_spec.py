# MasterFit food database: Spanish names for common foods in Mexico, each tied to a USDA SR Legacy entry
# (public domain values per 100 g, taken from the tempo-food-db package, CC-BY-4.0) or built as a recipe from them.
# F(name, category, usda_name, portions, aliases)      portions: [(label, grams)]
# R(name, category, [(usda_name, grams)], portions, aliases)  -> values per 100 g of the whole recipe
# ml are treated as grams (density about 1) for drinks.
FOODS = []
def F(n, cat, usda, por=(), al="", unit="g"): FOODS.append(dict(n=n, cat=cat, usda=usda, por=list(por), al=al, unit=unit))
def R(n, cat, parts, por=(), al="", unit="g"): FOODS.append(dict(n=n, cat=cat, parts=parts, por=list(por), al=al, unit=unit))

TORT = "Tortillas, ready-to-bake or -fry, corn"
FLOUR = "Tortillas, ready-to-bake or -fry, flour, refrigerated"
OIL = "Oil, corn, peanut, and olive"
PORK = "Pork, fresh, shoulder, (Boston butt), blade (steaks), separable lean and fat, cooked, braised"
BEEFSTEAK = "Beef, top sirloin, steak, separable lean and fat, trimmed to 1/8\" fat, all grades, cooked, broiled"
CHK = "Chicken, broilers or fryers, breast, meat only, cooked, roasted"
CHKSHRED = "Chicken, broilers or fryers, meat only, cooked, stewed"
ONION = "Onions, raw"
CIL = "Coriander (cilantro) leaves, raw"
TOMATO = "Tomatoes, red, ripe, raw, year round average"
LETT = "Lettuce, iceberg (includes crisphead types), raw"
CREMA = "Cream, sour, cultured"
FRESCO = "Cheese, fresco"
OAX = "Cheese, mozzarella, whole milk"
BEANS = "Refried beans, canned, traditional style"
SALSA = "Sauce, salsa, ready-to-serve"
AVO = "Avocados, raw, all commercial varieties"
EGG = "Egg, whole, cooked, scrambled"
RICE = "Rice, white, long-grain, regular, enriched, cooked"

# ---------- Tortillas, pan y cereales ----------
F("Tortilla de maíz", "Tortillas y pan", TORT, [("1 tortilla", 30), ("2 tortillas", 60), ("3 tortillas", 90)], "tortilla maiz")
F("Tortilla de harina", "Tortillas y pan", FLOUR, [("1 tortilla mediana", 45), ("1 tortilla grande", 70)], "tortilla trigo")
F("Tostada", "Tortillas y pan", "Tostada shells, corn", [("1 tostada", 13), ("3 tostadas", 39)], "tostadas horneadas")
F("Totopos", "Tortillas y pan", "Snacks, tortilla chips, plain, white corn", [("1 puño (15 piezas)", 28), ("1 bolsa chica", 45)], "nachos chips de tortilla")
F("Taco dorado (tortilla frita)", "Tortillas y pan", "Taco shells, baked", [("1 tortilla", 13)], "shell")
F("Pan blanco de caja", "Tortillas y pan", "Bread, white, commercially prepared (includes soft bread crumbs)", [("1 rebanada", 27), ("2 rebanadas", 54)], "pan bimbo pan de molde")
F("Pan integral de caja", "Tortillas y pan", "Bread, whole-wheat, commercially prepared", [("1 rebanada", 32), ("2 rebanadas", 64)], "pan integral de molde")
F("Bolillo", "Tortillas y pan", "Rolls, french", [("1 bolillo", 70), ("1/2 bolillo", 35)], "pan frances birote")
F("Telera", "Tortillas y pan", "Rolls, hard (includes kaiser)", [("1 telera", 80)], "pan para torta")
F("Pan dulce (concha)", "Tortillas y pan", "Sweet rolls, cheese", [("1 concha", 70), ("1/2 concha", 35)], "concha pan de dulce")
F("Dona glaseada", "Tortillas y pan", "Doughnuts, yeast-leavened, glazed, enriched (includes honey buns)", [("1 dona", 60)], "dona donut")
F("Cuernito / croissant", "Tortillas y pan", "Croissants, butter", [("1 pieza", 57)], "croissant cuerno")
F("Pan árabe / pita", "Tortillas y pan", "Bread, pita, white, enriched", [("1 pieza", 60)], "pita")
F("Bagel", "Tortillas y pan", "Bagels, plain, enriched, with calcium propionate (includes onion, poppy, sesame)", [("1 pieza", 105)])
F("Pan para hamburguesa", "Tortillas y pan", "Rolls, hamburger or hotdog, plain", [("1 pieza", 50)], "pan hot dog")
F("Galletas saladas", "Tortillas y pan", "Crackers, saltines (includes oyster, soda, soup)", [("4 galletas", 12), ("1 paquete (10)", 30)], "saladitas habaneras")
F("Galletas María", "Tortillas y pan", "Cookies, vanilla wafers, lower fat", [("5 galletas", 25), ("1 paquete", 55)], "galletas marias")
F("Hot cakes", "Tortillas y pan", "Pancakes, plain, prepared from recipe", [("1 hot cake", 40), ("3 hot cakes", 120)], "pancakes")
F("Waffle", "Tortillas y pan", "Waffles, plain, prepared from recipe", [("1 waffle", 75)])
F("Arroz blanco cocido", "Cereales y granos", RICE, [("1/2 taza", 80), ("1 taza", 158)], "arroz")
R("Arroz rojo (a la mexicana)", "Cereales y granos", [(RICE, 150), (OIL, 6), (TOMATO, 25), (ONION, 8)], [("1/2 taza", 90), ("1 taza", 180)], "arroz rojo arroz mexicano")
F("Arroz integral cocido", "Cereales y granos", "Rice, brown, long-grain, cooked", [("1/2 taza", 98), ("1 taza", 195)], "arroz cafe")
F("Pasta cocida", "Cereales y granos", "Pasta, cooked, enriched, without added salt", [("1/2 taza", 70), ("1 taza", 140)], "spaghetti espagueti macarrones fideo")
R("Sopa de fideo", "Cereales y granos", [("Pasta, cooked, enriched, without added salt", 60), ("Soup, chicken broth, ready-to-serve", 180), (TOMATO, 20), (OIL, 3)], [("1 plato", 260)], "sopa aguada fideos")
F("Avena en hojuelas (cruda)", "Cereales y granos", "Cereals, oats, regular and quick, not fortified, dry", [("1/4 taza", 20), ("1/2 taza", 40)], "avena oats")
F("Avena cocida con agua", "Cereales y granos", "Cereals, oats, regular and quick, cooked with water, without salt", [("1 taza", 234)], "atole de avena avena preparada")
F("Granola", "Cereales y granos", "Cereals ready-to-eat, granola, homemade", [("1/4 taza", 30), ("1/2 taza", 61)])
F("Cereal de hojuelas de maíz", "Cereales y granos", "Cereals ready-to-eat, KELLOGG, KELLOGG'S Corn Flakes", [("1 taza", 28)], "corn flakes zucaritas cereal")
F("Elote cocido", "Cereales y granos", "Corn, sweet, yellow, cooked, boiled, drained, without salt", [("1 elote mediano", 100), ("1 taza de granos", 145)], "mazorca maiz dulce")
R("Esquite", "Cereales y granos", [("Corn, sweet, yellow, cooked, boiled, drained, without salt", 140), ("Salad dressing, mayonnaise, regular", 10), ("Cheese, cotija, solid", 8), ("Lime juice, raw", 5)], [("1 vaso chico", 165), ("1 vaso grande", 300)], "esquites elote en vaso")
F("Palomitas naturales", "Cereales y granos", "Snacks, popcorn, air-popped", [("1 taza", 8), ("1 bolsa microondas", 75)], "palomitas de maiz")
F("Quinoa cocida", "Cereales y granos", "Quinoa, cooked", [("1/2 taza", 92), ("1 taza", 185)])
F("Papa cocida", "Cereales y granos", "Potatoes, boiled, cooked without skin, flesh, without salt", [("1 papa mediana", 150), ("1 taza en cubos", 156)], "papas hervidas")
F("Puré de papa", "Cereales y granos", "Potatoes, mashed, home-prepared, whole milk and butter added", [("1/2 taza", 105)], "pure")
F("Papas a la francesa", "Cereales y granos", "Potatoes, french fried, all types, salt not added in processing, frozen, oven-heated", [("Porción chica", 71), ("Porción mediana", 117)], "papas fritas")
F("Camote cocido", "Cereales y granos", "Sweet potato, cooked, baked in skin, flesh, without salt", [("1 camote mediano", 114)], "batata")
F("Harina de trigo", "Cereales y granos", "Wheat flour, white, all-purpose, enriched, bleached", [("1 cucharada", 8), ("1 taza", 125)])
F("Masa de maíz", "Cereales y granos", "Masa harina, enriched, yellow", [("1 bolita (1 tortilla)", 25)], "harina de maiz maseca")

# ---------- Leguminosas ----------
F("Frijoles de la olla", "Leguminosas", "Beans, pinto, mature seeds, cooked, boiled, without salt", [("1/2 taza", 86), ("1 taza", 171)], "frijol pinto bayo frijoles cocidos")
F("Frijoles negros cocidos", "Leguminosas", "Beans, black, mature seeds, cooked, boiled, without salt", [("1/2 taza", 86), ("1 taza", 172)], "frijol negro")
F("Frijoles refritos", "Leguminosas", BEANS, [("2 cucharadas", 30), ("1/2 taza", 120)], "refritos")
F("Lentejas cocidas", "Leguminosas", "Lentils, mature seeds, cooked, boiled, without salt", [("1/2 taza", 99), ("1 taza", 198)], "lenteja")
F("Garbanzos cocidos", "Leguminosas", "Chickpeas (garbanzo beans, bengal gram), mature seeds, cooked, boiled, without salt", [("1/2 taza", 82), ("1 taza", 164)], "garbanzo")
F("Habas cocidas", "Leguminosas", "Broadbeans (fava beans), mature seeds, cooked, boiled, without salt", [("1/2 taza", 85)], "haba")
F("Soya texturizada", "Leguminosas", "Soy protein isolate", [("1/4 taza seca", 20)], "proteina de soya")
F("Edamames", "Leguminosas", "Edamame, frozen, prepared", [("1/2 taza", 78)])
F("Hummus", "Leguminosas", "Hummus, commercial", [("2 cucharadas", 30)], "humus")
F("Tofu", "Leguminosas", "Tofu, firm, prepared with calcium sulfate and magnesium chloride (nigari)", [("1/2 taza", 126), ("100 g", 100)])

# ---------- Huevo ----------
F("Huevo entero cocido", "Huevo", "Egg, whole, cooked, hard-boiled", [("1 huevo", 50), ("2 huevos", 100)], "huevo duro huevo hervido")
F("Huevo estrellado", "Huevo", "Egg, whole, cooked, fried", [("1 huevo", 46), ("2 huevos", 92)], "huevo frito")
F("Huevo revuelto", "Huevo", EGG, [("1 huevo", 61), ("2 huevos", 122)], "huevos revueltos")
F("Clara de huevo", "Huevo", "Egg, white, raw, fresh", [("1 clara", 33), ("3 claras", 99)], "claras")
F("Yema de huevo", "Huevo", "Egg, yolk, raw, fresh", [("1 yema", 17)])
R("Huevo a la mexicana", "Huevo", [(EGG, 100), (TOMATO, 30), (ONION, 12), ("Peppers, jalapeno, raw", 6), (OIL, 4)], [("2 huevos", 150)], "huevos a la mexicana")
R("Huevo con jamón", "Huevo", [(EGG, 100), ("Ham, sliced, regular (approximately 11% fat)", 30), (OIL, 3)], [("2 huevos", 135)], "huevos con jamon")
R("Huevo con chorizo", "Huevo", [(EGG, 100), ("Sausage, pork, chorizo, link or ground, cooked, pan-fried", 30)], [("2 huevos", 130)], "huevos con chorizo")
R("Huevos rancheros", "Huevo", [("Egg, whole, cooked, fried", 92), (TORT, 60), (SALSA, 60), (OIL, 4)], [("1 plato (2 huevos)", 216)], "rancheros")
R("Omelette de queso", "Huevo", [(EGG, 100), (OAX, 25), ("Butter, salted", 4)], [("1 omelette (2 huevos)", 129)], "omelet tortilla de huevo")

# ---------- Carnes ----------
F("Pechuga de pollo asada", "Pollo y pavo", CHK, [("1 pieza chica (100 g)", 100), ("1 pieza mediana (150 g)", 150), ("1 pieza grande (200 g)", 200)], "pollo pechuga a la plancha")
F("Pollo deshebrado", "Pollo y pavo", CHKSHRED, [("1/2 taza", 70), ("1 taza", 140)], "pollo desmenuzado tinga")
F("Muslo de pollo sin piel", "Pollo y pavo", "Chicken, broilers or fryers, thigh, meat only, cooked, roasted", [("1 muslo", 52), ("2 muslos", 104)], "muslo")
F("Pierna de pollo con piel", "Pollo y pavo", "Chicken, broilers or fryers, drumstick, meat and skin, cooked, roasted", [("1 pierna", 72)], "pierna")
F("Alitas de pollo", "Pollo y pavo", "Chicken, broilers or fryers, wing, meat and skin, cooked, roasted", [("1 alita", 34), ("6 alitas", 204)], "alas")
F("Pollo frito empanizado", "Pollo y pavo", "Chicken, broilers or fryers, breast, meat and skin, cooked, fried, batter", [("1 pieza", 140)], "pollo kfc pollo frito")
F("Pollo rostizado (con piel)", "Pollo y pavo", "Chicken, broilers or fryers, meat and skin, cooked, roasted", [("1/4 de pollo", 220), ("1 pieza", 110)], "pollo rostizado")
F("Pechuga de pavo (embutido)", "Embutidos", "Turkey breast, sliced, prepackaged", [("1 rebanada", 20), ("3 rebanadas", 60)], "pavo rebanado")
F("Bistec de res asado", "Carnes", BEEFSTEAK, [("1 bistec (120 g)", 120), ("1 bistec grande (180 g)", 180)], "bistec res carne asada arrachera sirloin")
F("Carne molida de res", "Carnes", "Beef, ground, 85% lean meat / 15% fat, crumbles, cooked", [("1/2 taza", 70), ("100 g", 100)], "carne molida picadillo")
F("Carne molida de res magra", "Carnes", "Beef, ground, 95% lean meat / 5% fat, crumbles, cooked", [("1/2 taza", 70), ("100 g", 100)], "carne molida 95")
F("Arrachera", "Carnes", "Beef, flank, steak, separable lean and fat, trimmed to 0\" fat, choice, cooked, broiled", [("1 porción (150 g)", 150)], "falda flank")
F("Costilla de res", "Carnes", "Beef, short loin, t-bone steak, separable lean and fat, trimmed to 1/8\" fat, all grades, cooked, grilled", [("1 porción (150 g)", 150)], "costilla t-bone")
F("Carne deshebrada de res", "Carnes", "Beef, chuck, arm pot roast, separable lean only, trimmed to 0\" fat, all grades, cooked, braised", [("1/2 taza", 70)], "salpicon ropa vieja carne deshebrada")
F("Hamburguesa de res (carne)", "Carnes", "Beef, ground, 80% lean meat / 20% fat, patty, cooked, broiled", [("1 carne", 85)], "carne para hamburguesa")
F("Hígado de res", "Carnes", "Beef, variety meats and by-products, liver, cooked, pan-fried", [("1 porción", 100)], "higado")
F("Lomo de cerdo", "Carnes", "Pork, fresh, loin, tenderloin, separable lean only, cooked, roasted", [("1 porción (120 g)", 120)], "cerdo puerco lomo")
F("Chuleta de cerdo", "Carnes", "Pork, fresh, loin, center loin (chops), bone-in, separable lean and fat, cooked, broiled", [("1 chuleta", 120)], "chuleta")
F("Carnitas", "Carnes", PORK, [("1 taco de carnitas (relleno)", 40), ("100 g", 100)], "cerdo guisado")
F("Chicharrón de cerdo", "Carnes", "Snacks, pork skins, plain", [("1 puño", 15), ("1 bolsa", 30)], "chicharron")
F("Costillas de cerdo", "Carnes", "Pork, fresh, spareribs, separable lean and fat, cooked, braised", [("1 porción", 120)], "costillitas ribs")
F("Barbacoa de borrego", "Carnes", "Lamb, domestic, leg, whole (shank and sirloin), separable lean and fat, trimmed to 1/4\" fat, choice, cooked, roasted", [("1 taco (relleno)", 40), ("100 g", 100)], "barbacoa borrego cordero")
F("Cecina", "Carnes", "Beef, cured, dried", [("1 porción (60 g)", 60)], "tasajo carne seca")
F("Machaca", "Carnes", "Beef, cured, dried", [("2 cucharadas", 15), ("1/4 taza", 30)], "carne seca machacada")

# ---------- Embutidos ----------
F("Jamón de cerdo", "Embutidos", "Ham, sliced, regular (approximately 11% fat)", [("1 rebanada", 20), ("3 rebanadas", 60)], "jamon")
F("Salchicha", "Embutidos", "Frankfurter, beef, pork, and turkey, fat free", [("1 salchicha", 45)], "salchichas hot dog")
F("Salchicha de pavo", "Embutidos", "Frankfurter, turkey", [("1 salchicha", 45)], "salchicha pavo")
F("Chorizo", "Embutidos", "Sausage, pork, chorizo, link or ground, cooked, pan-fried", [("2 cucharadas", 30), ("1/4 taza", 50)], "chorizo cocinado")
F("Tocino", "Embutidos", "Pork, cured, bacon, cooked, pan-fried", [("1 rebanada", 8), ("3 rebanadas", 24)], "bacon")
F("Salami", "Embutidos", "Salami, cooked, beef and pork", [("1 rebanada", 10)])
F("Pepperoni", "Embutidos", "Pepperoni, beef and pork, sliced", [("5 rebanadas", 10)])
F("Mortadela", "Embutidos", "Bologna, beef and pork", [("1 rebanada", 28)], "bologna")
F("Queso de puerco", "Embutidos", "Headcheese, pork", [("1 rebanada", 28)], "queso de cabeza")

# ---------- Pescados y mariscos ----------
F("Atún en agua", "Pescados y mariscos", "Fish, tuna, light, canned in water, drained solids", [("1 lata drenada", 120), ("1/2 lata", 60)], "atun")
F("Atún en aceite", "Pescados y mariscos", "Fish, tuna, light, canned in oil, drained solids", [("1 lata drenada", 120)], "atun aceite")
F("Filete de tilapia", "Pescados y mariscos", "Fish, tilapia, cooked, dry heat", [("1 filete", 120)], "tilapia pescado blanco mojarra")
F("Filete de pescado blanco", "Pescados y mariscos", "Fish, cod, Atlantic, cooked, dry heat", [("1 filete", 120)], "basa bacalao pescado")
F("Salmón", "Pescados y mariscos", "Fish, salmon, Atlantic, farmed, cooked, dry heat", [("1 filete (120 g)", 120)], "salmon")
F("Camarones cocidos", "Pescados y mariscos", "Crustaceans, shrimp, cooked", [("10 camarones", 60), ("1 taza", 145)], "camaron")
F("Pescado empanizado", "Pescados y mariscos", "Fish, fish sticks, frozen, prepared", [("1 filete", 100)], "pescado frito")
F("Sardinas en tomate", "Pescados y mariscos", "Fish, sardine, Pacific, canned in tomato sauce, drained solids with bone", [("1 sardina", 38), ("1 lata", 155)], "sardina")
F("Pulpo", "Pescados y mariscos", "Mollusks, octopus, common, cooked, moist heat", [("1 porción", 100)])
F("Surimi", "Pescados y mariscos", "Surimi", [("1 barrita", 17), ("5 barritas", 85)], "kanikama palitos de cangrejo")
R("Ceviche de pescado", "Pescados y mariscos", [("Fish, tilapia, raw", 100), (TOMATO, 30), (ONION, 15), (CIL, 3), ("Lime juice, raw", 15), ("Cucumber, peeled, raw", 20)], [("1 tostada (porción)", 80), ("1 copa", 180)], "ceviche")
R("Coctel de camarón", "Pescados y mariscos", [("Crustaceans, shrimp, cooked", 100), ("Catsup", 40), (TOMATO, 30), (ONION, 12), (AVO, 25), ("Vegetable juice cocktail, canned", 60)], [("1 copa", 267)], "coctel de camaron campechana")

# ---------- Lácteos ----------
F("Leche entera", "Lácteos", "Milk, whole, 3.25% milkfat, with added vitamin D", [("1 vaso (240 ml)", 244), ("1/2 vaso", 122)], "leche", "ml")
F("Leche semidescremada", "Lácteos", "Milk, reduced fat, fluid, 2% milkfat, with added vitamin A and vitamin D", [("1 vaso (240 ml)", 244)], "leche light leche 2%", "ml")
F("Leche descremada", "Lácteos", "Milk, nonfat, fluid, with added vitamin A and vitamin D (fat free or skim)", [("1 vaso (240 ml)", 245)], "leche light leche sin grasa", "ml")
F("Leche deslactosada light", "Lácteos", "Milk, lowfat, fluid, 1% milkfat, with added vitamin A and vitamin D", [("1 vaso (240 ml)", 244)], "deslactosada", "ml")
F("Leche de almendra sin azúcar", "Lácteos", "Beverages, almond milk, unsweetened, shelf stable", [("1 vaso (240 ml)", 240)], "almendra", "ml")
F("Leche de soya", "Lácteos", "Soymilk, original and vanilla, with added calcium, vitamins A and D", [("1 vaso (240 ml)", 243)], "soya", "ml")
F("Leche de coco (bebida)", "Lácteos", "Beverages, coconut milk, sweetened, fortified with calcium, vitamins A, B12, D2", [("1 vaso (240 ml)", 244)], "", "ml")
F("Yogur natural", "Lácteos", "Yogurt, plain, whole milk", [("1 taza", 245), ("1 vasito (150 g)", 150)], "yogurt")
F("Yogur griego natural", "Lácteos", "Yogurt, Greek, plain, nonfat", [("1 vasito (150 g)", 150), ("1 taza", 245)], "griego yogurt griego")
F("Yogur de frutas", "Lácteos", "Yogurt, fruit, low fat, 9 grams protein per 8 ounce", [("1 vasito (125 g)", 125)], "yoghurt sabor")
F("Yogur bebible", "Lácteos", "Beverages, yogurt drink, Kefir, plain", [("1 botella (250 ml)", 250)], "yakult bebible kefir", "ml")
F("Crema", "Lácteos", CREMA, [("1 cucharada", 15), ("2 cucharadas", 30)], "crema acida crema mexicana")
F("Media crema", "Lácteos", "Cream, half and half", [("1 cucharada", 15)], "media crema")
F("Mantequilla", "Lácteos", "Butter, salted", [("1 cucharadita", 5), ("1 cucharada", 14)], "mantequilla")
F("Leche condensada", "Lácteos", "Milk, canned, condensed, sweetened", [("1 cucharada", 19)], "lechera")
F("Leche evaporada", "Lácteos", "Milk, canned, evaporated, without added vitamin A and vitamin D", [("1/4 taza", 63)], "carnation clavel")
F("Helado de vainilla", "Lácteos", "Ice creams, vanilla", [("1 bola", 66), ("1 taza", 132)], "nieve helado")
F("Queso fresco", "Quesos", FRESCO, [("1 rebanada (30 g)", 30), ("1/4 taza desmoronado", 35)], "queso blanco ranchero")
F("Queso panela", "Quesos", "Cheese, queso blanco", [("1 rebanada (30 g)", 30), ("1 porción (60 g)", 60)], "panela")
F("Queso Oaxaca", "Quesos", OAX, [("1 porción (30 g)", 30), ("1/4 taza deshebrado", 28)], "quesillo queso de hebra mozzarella")
F("Queso manchego", "Quesos", "Cheese, monterey", [("1 rebanada (21 g)", 21), ("1/4 taza rallado", 28)], "manchego monterey")
F("Queso Chihuahua", "Quesos", "Cheese, cheddar", [("1 rebanada (21 g)", 21)], "chihuahua menonita cheddar")
F("Queso cotija", "Quesos", "Cheese, cotija, solid", [("1 cucharada", 7), ("2 cucharadas", 14)], "cotija anejo")
F("Queso amarillo (rebanada)", "Quesos", "Cheese, pasteurized process, American, fortified with vitamin D", [("1 rebanada", 21)], "queso americano")
F("Queso cottage", "Quesos", "Cheese, cottage, lowfat, 2% milkfat", [("1/2 taza", 113)], "cottage requeson")
F("Requesón", "Quesos", "Cheese, ricotta, part skim milk", [("1/4 taza", 62)], "ricotta")
F("Queso crema", "Quesos", "Cheese, cream", [("1 cucharada", 15), ("2 cucharadas", 30)], "philadelphia")
F("Queso parmesano", "Quesos", "Cheese, parmesan, grated", [("1 cucharada", 5)], "parmesano")
F("Queso de cabra", "Quesos", "Cheese, goat, soft type", [("1 porción (28 g)", 28)], "cabra")

# ---------- Frutas ----------
F("Plátano", "Frutas", "Bananas, raw", [("1 plátano mediano", 118), ("1 plátano chico", 101)], "platano banana")
F("Plátano macho frito", "Frutas", "Plantains, yellow, fried, Latino restaurant", [("1/2 plátano", 75)], "platano macho")
F("Manzana", "Frutas", "Apples, raw, with skin (Includes foods for USDA's Food Distribution Program)", [("1 manzana mediana", 182), ("1 manzana chica", 149)], "manzana roja verde")
F("Naranja", "Frutas", "Oranges, raw, all commercial varieties", [("1 naranja", 131)], "naranja")
F("Mandarina", "Frutas", "Tangerines, (mandarin oranges), raw", [("1 mandarina", 88)], "mandarina")
F("Mango", "Frutas", "Mangos, raw", [("1 mango", 200), ("1 taza en cubos", 165)], "mango ataulfo manila")
F("Papaya", "Frutas", "Papayas, raw", [("1 taza en cubos", 145), ("1 rebanada", 150)], "papaya")
F("Piña", "Frutas", "Pineapple, raw, all varieties", [("1 taza en cubos", 165), ("1 rebanada", 84)], "pina anana")
F("Sandía", "Frutas", "Watermelon, raw", [("1 taza en cubos", 152), ("1 rebanada", 286)], "sandia")
F("Melón", "Frutas", "Melons, cantaloupe, raw", [("1 taza en cubos", 160), ("1 rebanada", 69)], "melon chino")
F("Fresas", "Frutas", "Strawberries, raw", [("1 taza", 152), ("5 fresas", 60)], "fresa")
F("Uvas", "Frutas", "Grapes, red or green (European type, such as Thompson seedless), raw", [("1 taza", 151), ("10 uvas", 49)], "uva")
F("Pera", "Frutas", "Pears, raw", [("1 pera", 178)], "pera")
F("Durazno", "Frutas", "Peaches, yellow, raw", [("1 durazno", 150)], "durazno melocoton")
F("Guayaba", "Frutas", "Guavas, common, raw", [("1 guayaba", 55), ("3 guayabas", 165)], "guayaba")
F("Kiwi", "Frutas", "Kiwifruit, green, raw", [("1 kiwi", 69)])
F("Toronja", "Frutas", "Grapefruit, raw, pink and red, all areas", [("1/2 toronja", 123)], "toronja pomelo")
F("Moras azules", "Frutas", "Blueberries, raw", [("1 taza", 148), ("1/2 taza", 74)], "arandanos blueberries")
F("Frambuesas", "Frutas", "Raspberries, raw", [("1 taza", 123)], "frambuesa")
F("Zarzamoras", "Frutas", "Blackberries, raw", [("1 taza", 144)], "zarzamora moras")
F("Ciruela", "Frutas", "Plums, raw", [("1 ciruela", 66)], "ciruela")
F("Tuna (fruta)", "Frutas", "Prickly pears, raw", [("1 tuna", 103)], "tuna nopal fruta")
F("Mamey", "Frutas", "Mamey sapote, (marmalade plum), raw", [("1/2 mamey", 170)], "mamey")
F("Chicozapote", "Frutas", "Sapodilla, raw", [("1 pieza", 170)], "zapote chico")
F("Granada", "Frutas", "Pomegranates, raw", [("1/2 taza de granos", 87)], "granada")
F("Coco rallado", "Frutas", "Nuts, coconut meat, dried (desiccated), not sweetened", [("1 cucharada", 5), ("1/4 taza", 20)], "coco")
F("Pasas", "Frutas", "Raisins, seedless", [("1 cucharada", 9), ("1 cajita", 43)], "uvas pasas")
F("Dátiles", "Frutas", "Dates, medjool", [("1 dátil", 24)], "datil")
F("Ciruela pasa", "Frutas", "Plums, dried (prunes), uncooked", [("3 piezas", 29)], "ciruela pasa")
F("Jícama", "Frutas", "Yambean (jicama), raw", [("1 taza en bastones", 120)], "jicama")
F("Limón", "Frutas", "Limes, raw", [("1 limón", 67)], "limon lima")
F("Aguacate", "Frutas", AVO, [("1/4 aguacate", 50), ("1/2 aguacate", 100), ("1 aguacate", 200)], "palta")
R("Fruta picada con chile y limón", "Frutas", [("Papayas, raw", 60), ("Melons, cantaloupe, raw", 60), ("Yambean (jicama), raw", 50), ("Cucumber, peeled, raw", 40), ("Lime juice, raw", 8)], [("1 vaso", 218)], "fruta picada coctel de frutas")

# ---------- Verduras ----------
F("Jitomate", "Verduras", TOMATO, [("1 jitomate", 123), ("1 taza picado", 180)], "tomate rojo")
F("Tomate verde", "Verduras", "Tomatillos, raw", [("1 tomate", 34), ("1 taza", 132)], "tomatillo tomate de cascara")
F("Lechuga", "Verduras", "Lettuce, cos or romaine, raw", [("1 taza picada", 47), ("2 tazas", 94)], "lechuga romana")
F("Espinaca", "Verduras", "Spinach, raw", [("1 taza cruda", 30), ("1/2 taza cocida", 90)], "espinacas")
F("Pepino", "Verduras", "Cucumber, with peel, raw", [("1 pepino", 300), ("1 taza rebanado", 119)], "pepino")
F("Zanahoria", "Verduras", "Carrots, raw", [("1 zanahoria", 61), ("1 taza rallada", 110)], "zanahoria")
F("Brócoli cocido", "Verduras", "Broccoli, cooked, boiled, drained, without salt", [("1 taza", 156), ("1/2 taza", 78)], "brocoli")
F("Coliflor cocida", "Verduras", "Cauliflower, cooked, boiled, drained, without salt", [("1 taza", 124)], "coliflor")
F("Calabacita cocida", "Verduras", "Squash, summer, zucchini, includes skin, cooked, boiled, drained, without salt", [("1 taza", 180), ("1 calabacita", 120)], "calabaza zucchini")
F("Chayote cocido", "Verduras", "Chayote, fruit, cooked, boiled, drained, without salt", [("1 taza", 160), ("1/2 chayote", 100)], "chayote")
F("Nopales cocidos", "Verduras", "Nopales, cooked, without salt", [("1 taza", 149), ("1 nopal", 70)], "nopal nopalitos")
F("Ejotes cocidos", "Verduras", "Beans, snap, green, cooked, boiled, drained, without salt", [("1 taza", 125)], "ejote")
F("Chícharos cocidos", "Verduras", "Peas, green, cooked, boiled, drained, without salt", [("1/2 taza", 80)], "chicharo guisantes")
F("Champiñones", "Verduras", "Mushrooms, white, cooked, boiled, drained, without salt", [("1/2 taza", 78)], "champinon hongos setas")
F("Cebolla", "Verduras", ONION, [("1/4 cebolla", 28), ("1 cebolla", 110)], "cebolla")
F("Ajo", "Verduras", "Garlic, raw", [("1 diente", 3)], "ajo")
F("Chile jalapeño", "Verduras", "Peppers, jalapeno, raw", [("1 chile", 14)], "jalapeno chile")
F("Chile serrano", "Verduras", "Peppers, serrano, raw", [("1 chile", 6)], "serrano")
F("Chile poblano", "Verduras", "Peppers, sweet, green, raw", [("1 chile", 120)], "poblano")
F("Chiles en vinagre", "Verduras", "Peppers, jalapeno, canned, solids and liquids", [("2 cucharadas", 26)], "rajas en vinagre")
F("Pimiento morrón", "Verduras", "Peppers, sweet, red, raw", [("1 pimiento", 119), ("1/2 taza", 75)], "morron pimiento")
F("Apio", "Verduras", "Celery, raw", [("1 rama", 40)], "apio")
F("Betabel", "Verduras", "Beets, cooked, boiled, drained", [("1/2 taza", 85)], "betabel remolacha")
F("Col / repollo", "Verduras", "Cabbage, raw", [("1 taza rallada", 70)], "col repollo")
F("Verduras mixtas cocidas", "Verduras", "Vegetables, mixed, frozen, cooked, boiled, drained, without salt", [("1 taza", 182)], "mix de verduras")
F("Ensalada verde", "Verduras", "Lettuce, green leaf, raw", [("1 plato", 100)], "ensalada")
F("Elote (granos) en lata", "Verduras", "Corn, sweet, yellow, canned, whole kernel, drained solids", [("1/2 taza", 82)], "granos de elote")
F("Flor de calabaza", "Verduras", "Squash, summer, all varieties, raw", [("1 taza", 134)], "flor de calabaza")
F("Huitlacoche", "Verduras", "Mushrooms, white, raw", [("1/2 taza", 50)], "cuitlacoche")
F("Verdolagas", "Verduras", "Purslane, cooked, boiled, drained, without salt", [("1 taza", 115)], "verdolaga")
F("Quelites / acelgas", "Verduras", "Chard, swiss, cooked, boiled, drained, without salt", [("1 taza", 175)], "acelga quelite")

# ---------- Grasas, semillas y untables ----------
F("Aceite vegetal", "Grasas y semillas", OIL, [("1 cucharadita", 5), ("1 cucharada", 14)], "aceite de oliva aceite canola")
F("Manteca de cerdo", "Grasas y semillas", "Lard", [("1 cucharada", 13)], "manteca")
F("Mayonesa", "Grasas y semillas", "Salad dressing, mayonnaise, regular", [("1 cucharada", 14), ("1 cucharadita", 5)], "mayonesa")
F("Crema de cacahuate", "Grasas y semillas", "Peanut butter, smooth style, with salt", [("1 cucharada", 16), ("2 cucharadas", 32)], "mantequilla de mani peanut butter")
F("Cacahuates", "Grasas y semillas", "Peanuts, all types, dry-roasted, with salt", [("1 puño (28 g)", 28), ("1/4 taza", 37)], "cacahuate mani japoneses")
F("Almendras", "Grasas y semillas", "Nuts, almonds", [("10 almendras", 12), ("1 puño (28 g)", 28)], "almendra")
F("Nueces", "Grasas y semillas", "Nuts, walnuts, english", [("1 puño (28 g)", 28), ("5 mitades", 10)], "nuez")
F("Nuez de la India", "Grasas y semillas", "Nuts, cashew nuts, dry roasted, with salt added", [("1 puño (28 g)", 28)], "marañon cashew")
F("Pistaches", "Grasas y semillas", "Nuts, pistachio nuts, dry roasted, with salt added", [("1 puño (28 g)", 28)], "pistache")
F("Pepitas de calabaza", "Grasas y semillas", "Seeds, pumpkin and squash seed kernels, dried", [("1 cucharada", 9), ("1/4 taza", 32)], "pepitas semillas de calabaza")
F("Semillas de girasol", "Grasas y semillas", "Seeds, sunflower seed kernels, dried", [("1 cucharada", 9)], "girasol")
F("Chía", "Grasas y semillas", "Seeds, chia seeds, dried", [("1 cucharada", 12)], "chia")
F("Linaza", "Grasas y semillas", "Seeds, flaxseed", [("1 cucharada", 10)], "linaza")
F("Ajonjolí", "Grasas y semillas", "Seeds, sesame seeds, whole, dried", [("1 cucharada", 9)], "ajonjoli sesamo")
F("Aceitunas", "Grasas y semillas", "Olives, ripe, canned (small-extra large)", [("5 aceitunas", 22)], "aceituna")

# ---------- Bebidas ----------
F("Agua natural", "Bebidas", "Beverages, water, tap, drinking", [("1 vaso (250 ml)", 250), ("1 litro", 1000)], "agua", "ml")
F("Refresco de cola", "Bebidas", "Beverages, carbonated, cola, regular", [("1 lata (355 ml)", 368), ("1 botella (600 ml)", 621)], "coca cola refresco soda pepsi", "ml")
F("Refresco de cola sin azúcar", "Bebidas", "Beverages, carbonated, cola, without caffeine, low calorie", [("1 lata (355 ml)", 355)], "coca sin azucar light zero dieta", "ml")
F("Refresco de sabor", "Bebidas", "Beverages, carbonated, orange", [("1 lata (355 ml)", 372), ("1 botella (600 ml)", 628)], "fanta sprite refresco naranja", "ml")
F("Agua mineral", "Bebidas", "Beverages, carbonated, club soda", [("1 botella (355 ml)", 355)], "agua mineral topo chico", "ml")
F("Jugo de naranja natural", "Bebidas", "Orange juice, raw", [("1 vaso (240 ml)", 248)], "jugo naranja", "ml")
F("Jugo de manzana", "Bebidas", "Apple juice, canned or bottled, unsweetened, without added ascorbic acid", [("1 vaso (240 ml)", 248), ("1 cajita (200 ml)", 207)], "jugo", "ml")
F("Néctar de fruta", "Bebidas", "Peach nectar, canned, without added ascorbic acid", [("1 lata (335 ml)", 350)], "nectar jumex", "ml")
F("Agua de horchata", "Bebidas", "Beverages, rice milk, unsweetened", [("1 vaso (300 ml)", 300)], "horchata", "ml")
F("Agua de jamaica", "Bebidas", "Beverages, fruit punch drink, with added nutrients, canned", [("1 vaso (300 ml)", 300)], "jamaica agua de sabor", "ml")
F("Agua de limón", "Bebidas", "Lemonade, frozen concentrate, white, prepared with water", [("1 vaso (300 ml)", 300)], "limonada", "ml")
F("Café negro", "Bebidas", "Beverages, coffee, brewed, prepared with tap water", [("1 taza (240 ml)", 237)], "cafe americano espresso", "ml")
R("Café con leche", "Bebidas", [("Beverages, coffee, brewed, prepared with tap water", 120), ("Milk, whole, 3.25% milkfat, with added vitamin D", 120)], [("1 taza (240 ml)", 240)], "latte cafe con leche", "ml")
R("Café con leche y azúcar", "Bebidas", [("Beverages, coffee, brewed, prepared with tap water", 120), ("Milk, whole, 3.25% milkfat, with added vitamin D", 120), ("Sugars, granulated", 8)], [("1 taza (240 ml)", 248)], "cafe con azucar", "ml")
F("Capuchino", "Bebidas", "Beverages, coffee, brewed, espresso, restaurant-prepared", [("1 taza", 30)], "espresso", "ml")
F("Té sin azúcar", "Bebidas", "Beverages, tea, black, brewed, prepared with tap water", [("1 taza (240 ml)", 237)], "te infusion", "ml")
F("Chocolate con leche (bebida)", "Bebidas", "Milk, chocolate, fluid, commercial, whole, with added vitamin A and vitamin D", [("1 taza (240 ml)", 250)], "chocolate caliente nesquik", "ml")
F("Atole", "Bebidas", "Beverages, chocolate-flavored drink, whey and milk based", [("1 taza (240 ml)", 240)], "atole champurrado", "ml")
F("Licuado de plátano", "Bebidas", "Beverages, smoothie, fruit, ready-to-drink", [("1 vaso (300 ml)", 300)], "licuado smoothie", "ml")
F("Bebida deportiva", "Bebidas", "Beverages, sports drink, ready-to-drink", [("1 botella (600 ml)", 600)], "gatorade powerade electrolit", "ml")
F("Bebida energética", "Bebidas", "Beverages, Energy drink, RED BULL", [("1 lata (250 ml)", 260)], "red bull monster", "ml")
F("Cerveza", "Bebidas", "Alcoholic beverage, beer, regular, all", [("1 lata (355 ml)", 356), ("1 caguama (940 ml)", 945)], "chela", "ml")
F("Cerveza light", "Bebidas", "Alcoholic beverage, beer, light", [("1 lata (355 ml)", 354)], "ultra light", "ml")
F("Vino tinto", "Bebidas", "Alcoholic beverage, wine, table, red", [("1 copa (150 ml)", 147)], "vino", "ml")
F("Tequila / mezcal", "Bebidas", "Alcoholic beverage, distilled, all (gin, rum, vodka, whiskey) 80 proof", [("1 caballito (45 ml)", 42)], "tequila mezcal vodka ron whisky", "ml")
F("Proteína en polvo (whey)", "Bebidas", "Beverages, Whey protein powder isolate", [("1 scoop", 30)], "whey proteina")

# ---------- Dulces, postres y botanas ----------
F("Azúcar", "Dulces y botanas", "Sugars, granulated", [("1 cucharadita", 4), ("1 cucharada", 12.5)], "azucar")
F("Miel", "Dulces y botanas", "Honey", [("1 cucharadita", 7), ("1 cucharada", 21)], "miel de abeja")
F("Mermelada", "Dulces y botanas", "Jams and preserves", [("1 cucharada", 20)], "mermelada")
F("Cajeta", "Dulces y botanas", "Syrups, chocolate, fudge-type", [("1 cucharada", 19)], "cajeta dulce de leche")
F("Chocolate de leche", "Dulces y botanas", "Candies, milk chocolate", [("1 barra chica", 44), ("1 cuadrito", 7)], "chocolate")
F("Chocolate amargo 70%", "Dulces y botanas", "Chocolate, dark, 70-85% cacao solids", [("2 cuadritos", 20)], "chocolate oscuro")
F("Gomitas", "Dulces y botanas", "Candies, gumdrops, starch jelly pieces", [("10 gomitas", 25)], "gomitas")
F("Paleta de hielo", "Dulces y botanas", "Ice pops", [("1 paleta", 60)], "paleta helada")
F("Papas fritas de bolsa", "Dulces y botanas", "Snacks, potato chips, plain, salted", [("1 bolsa chica (45 g)", 45), ("1 puño", 28)], "sabritas papitas")
F("Galletas con chispas", "Dulces y botanas", "Cookies, chocolate chip, commercially prepared, regular, higher fat, enriched", [("1 galleta", 16), ("3 galletas", 48)], "chokis galletas chocolate")
F("Galletas tipo sándwich", "Dulces y botanas", "Cookies, chocolate sandwich, with creme filling, regular", [("3 galletas", 34)], "oreo emperador")
F("Pastel de chocolate", "Dulces y botanas", "Cake, chocolate, commercially prepared with chocolate frosting, in-store bakery", [("1 rebanada", 95)], "pastel")
F("Pay de queso", "Dulces y botanas", "Cheesecake commercially prepared", [("1 rebanada", 80)], "cheesecake")
F("Flan", "Dulces y botanas", "Desserts, flan, caramel custard, prepared-from-recipe", [("1 porción", 150)], "flan napolitano")
F("Gelatina", "Dulces y botanas", "Gelatin desserts, dry mix, reduced calorie, with aspartame, prepared with water", [("1 vasito", 120)], "gelatina light")
F("Arroz con leche", "Dulces y botanas", "Rice pudding, ready-to-eat", [("1 taza", 220), ("1/2 taza", 110)], "arroz con leche")
F("Churro", "Dulces y botanas", "Churros, fried", [("1 churro", 26)], "churros")
F("Barra de granola", "Dulces y botanas", "Snacks, granola bars, hard, plain", [("1 barra", 25)], "barrita nature valley")
F("Barra de proteína", "Dulces y botanas", "Snacks, granola bar, chocolate chip, with nuts", [("1 barra", 60)], "protein bar")
F("Mazapán", "Dulces y botanas", "Candies, marzipan", [("1 mazapán", 28)], "mazapan de la rosa")
F("Pan de muerto", "Dulces y botanas", "Sweet rolls, cinnamon, commercially prepared with raisins", [("1 pieza chica", 90)], "pan de muerto")
F("Rosca / pan dulce relleno", "Dulces y botanas", "Danish pastry, fruit, enriched (includes apple, cinnamon, raisin, lemon, raspberry, strawberry)", [("1 pieza", 71)], "danesa")

# ---------- Salsas y condimentos ----------
F("Salsa roja / verde", "Salsas y condimentos", SALSA, [("1 cucharada", 16), ("1/4 taza", 65)], "salsa picante salsa casera")
R("Guacamole", "Salsas y condimentos", [(AVO, 100), (TOMATO, 20), (ONION, 10), (CIL, 3), ("Lime juice, raw", 5)], [("2 cucharadas", 30), ("1/4 taza", 60)], "guacamole")
R("Pico de gallo", "Salsas y condimentos", [(TOMATO, 60), (ONION, 20), (CIL, 5), ("Peppers, serrano, raw", 5), ("Lime juice, raw", 5)], [("2 cucharadas", 30), ("1/4 taza", 50)], "salsa mexicana")
F("Salsa valentina / botanera", "Salsas y condimentos", "Sauce, hot chile, sriracha", [("1 cucharadita", 6)], "valentina salsa botanera tapatio")
F("Catsup", "Salsas y condimentos", "Catsup", [("1 cucharada", 17)], "ketchup")
F("Mostaza", "Salsas y condimentos", "Mustard, prepared, yellow", [("1 cucharadita", 5)], "mostaza")
F("Aderezo ranch / césar", "Salsas y condimentos", "Salad dressing, ranch dressing, regular", [("1 cucharada", 15), ("2 cucharadas", 30)], "aderezo")
F("Mole (salsa)", "Salsas y condimentos", "Sauce, mole poblano, ready-to-serve", [("1/2 taza", 125)], "mole poblano")
F("Salsa de soya", "Salsas y condimentos", "Soy sauce made from soy and wheat (shoyu)", [("1 cucharada", 16)], "soya")
F("Salsa de tomate (puré)", "Salsas y condimentos", "Tomato products, canned, sauce", [("1/4 taza", 61)], "pure de tomate")
F("Chamoy", "Salsas y condimentos", "Sauce, sweet and sour, ready-to-serve", [("1 cucharada", 16)], "chamoy")
F("Tajín / chile en polvo", "Salsas y condimentos", "Spices, chili powder", [("1 cucharadita", 3)], "tajin chile piquin")

# ---------- Platillos mexicanos (recetas típicas) ----------
R("Taco de pastor", "Platillos mexicanos", [(TORT, 30), (PORK, 40), ("Pineapple, raw, all varieties", 8), (ONION, 8), (CIL, 2)], [("1 taco", 88), ("3 tacos", 264), ("5 tacos", 440)], "tacos al pastor taco al pastor")
R("Taco de asada", "Platillos mexicanos", [(TORT, 30), (BEEFSTEAK, 45), (ONION, 8), (CIL, 2)], [("1 taco", 85), ("3 tacos", 255)], "tacos de asada bistec")
R("Taco de carnitas", "Platillos mexicanos", [(TORT, 30), (PORK, 45), (ONION, 8), (CIL, 2)], [("1 taco", 85), ("3 tacos", 255)], "tacos de carnitas")
R("Taco de barbacoa", "Platillos mexicanos", [(TORT, 30), ("Lamb, domestic, leg, whole (shank and sirloin), separable lean and fat, trimmed to 1/4\" fat, choice, cooked, roasted", 45), (ONION, 8), (CIL, 2)], [("1 taco", 85), ("3 tacos", 255)], "tacos de barbacoa")
R("Taco de pollo", "Platillos mexicanos", [(TORT, 30), (CHKSHRED, 45), (LETT, 10), (SALSA, 10)], [("1 taco", 95), ("3 tacos", 285)], "tacos de pollo")
R("Taco de guisado", "Platillos mexicanos", [(TORT, 30), (RICE, 25), ("Beef, chuck, arm pot roast, separable lean only, trimmed to 0\" fat, all grades, cooked, braised", 35), (OIL, 4)], [("1 taco", 94), ("3 tacos", 282)], "tacos de guisado")
R("Taco de pescado capeado", "Platillos mexicanos", [(TORT, 30), ("Fish, fish sticks, frozen, prepared", 50), ("Cabbage, raw", 15), ("Salad dressing, mayonnaise, regular", 8)], [("1 taco", 103), ("3 tacos", 309)], "tacos de pescado tacos baja")
R("Taco de canasta", "Platillos mexicanos", [(TORT, 30), (BEANS, 25), (OIL, 6)], [("1 taco", 61), ("5 tacos", 305)], "tacos de canasta sudados")
R("Taco de suadero", "Platillos mexicanos", [(TORT, 30), ("Beef, brisket, flat half, separable lean and fat, trimmed to 1/8\" fat, all grades, cooked, braised", 45), (ONION, 8), (CIL, 2)], [("1 taco", 85), ("3 tacos", 255)], "tacos de suadero")
R("Taco dorado de pollo", "Platillos mexicanos", [(TORT, 30), (CHKSHRED, 30), (OIL, 6), (CREMA, 10), (LETT, 10), (FRESCO, 5)], [("1 taco", 91), ("3 tacos", 273)], "flautas tacos dorados")
R("Quesadilla de queso (maíz)", "Platillos mexicanos", [(TORT, 30), (OAX, 30)], [("1 quesadilla", 60), ("2 quesadillas", 120)], "quesadilla")
R("Quesadilla de harina", "Platillos mexicanos", [(FLOUR, 45), (OAX, 35)], [("1 quesadilla", 80)], "sincronizada quesadilla de harina")
R("Quesadilla frita de comal", "Platillos mexicanos", [("Masa harina, enriched, yellow", 35), (OAX, 25), (OIL, 8)], [("1 quesadilla", 68)], "quesadilla frita")
R("Sincronizada", "Platillos mexicanos", [(FLOUR, 90), ("Ham, sliced, regular (approximately 11% fat)", 30), (OAX, 30)], [("1 sincronizada", 150)], "sincronizadas")
R("Gringa", "Platillos mexicanos", [(FLOUR, 45), (PORK, 50), (OAX, 30), ("Pineapple, raw, all varieties", 10)], [("1 gringa", 135)], "gringas")
R("Burrito de frijol con queso", "Platillos mexicanos", [(FLOUR, 70), (BEANS, 100), ("Cheese, cheddar", 30)], [("1 burrito", 200)], "burrito")
R("Burrito de carne", "Platillos mexicanos", [(FLOUR, 70), ("Beef, chuck, arm pot roast, separable lean only, trimmed to 0\" fat, all grades, cooked, braised", 90), (BEANS, 50), (RICE, 40), ("Cheese, cheddar", 20)], [("1 burrito", 270)], "burrito de machaca burro")
R("Enchiladas verdes de pollo", "Platillos mexicanos", [(TORT, 90), (CHKSHRED, 90), ("Sauce, salsa, verde, ready-to-serve", 120), (CREMA, 20), (FRESCO, 20), (OIL, 6)], [("Orden de 3", 346), ("1 enchilada", 115)], "enchiladas suizas enchiladas verdes")
R("Enchiladas rojas", "Platillos mexicanos", [(TORT, 90), (FRESCO, 45), ("Sauce, enchilada, red, mild, ready to serve", 120), (CREMA, 20), (ONION, 10), (OIL, 6)], [("Orden de 3", 291), ("1 enchilada", 97)], "enchiladas rojas")
R("Enchiladas de mole", "Platillos mexicanos", [(TORT, 90), (CHKSHRED, 90), ("Sauce, mole poblano, ready-to-serve", 120), ("Seeds, sesame seeds, whole, dried", 3)], [("Orden de 3", 303)], "enmoladas")
R("Enfrijoladas", "Platillos mexicanos", [(TORT, 90), (BEANS, 150), (FRESCO, 30), (CREMA, 20)], [("Orden de 3", 290)], "enfrijoladas")
R("Chilaquiles rojos", "Platillos mexicanos", [("Snacks, tortilla chips, plain, white corn", 70), ("Sauce, enchilada, red, mild, ready to serve", 150), (CREMA, 20), (FRESCO, 20), (ONION, 10)], [("1 plato", 270), ("1/2 plato", 135)], "chilaquiles")
R("Chilaquiles verdes con pollo", "Platillos mexicanos", [("Snacks, tortilla chips, plain, white corn", 70), ("Sauce, salsa, verde, ready-to-serve", 150), (CHKSHRED, 60), (CREMA, 20), (FRESCO, 20)], [("1 plato", 320)], "chilaquiles verdes")
R("Chilaquiles con huevo", "Platillos mexicanos", [("Snacks, tortilla chips, plain, white corn", 70), (SALSA, 150), ("Egg, whole, cooked, fried", 46), (CREMA, 20), (FRESCO, 20)], [("1 plato", 306)], "chilaquiles con huevo")
R("Molletes", "Platillos mexicanos", [("Rolls, french", 70), (BEANS, 60), (OAX, 30), ("Butter, salted", 5)], [("2 mitades (1 bolillo)", 165), ("1 mitad", 83)], "mollete")
R("Torta de jamón", "Platillos mexicanos", [("Rolls, hard (includes kaiser)", 80), ("Ham, sliced, regular (approximately 11% fat)", 50), (OAX, 25), (AVO, 25), (TOMATO, 20), ("Salad dressing, mayonnaise, regular", 10), (BEANS, 20)], [("1 torta", 230)], "torta")
R("Torta de milanesa", "Platillos mexicanos", [("Rolls, hard (includes kaiser)", 80), ("Beef, top sirloin, steak, separable lean and fat, trimmed to 1/8\" fat, all grades, cooked, broiled", 90), ("Bread crumbs, dry, grated, plain", 15), (OIL, 10), (AVO, 25), (TOMATO, 20), (BEANS, 20), ("Salad dressing, mayonnaise, regular", 10)], [("1 torta", 270)], "torta de milanesa")
R("Torta ahogada", "Platillos mexicanos", [("Rolls, french", 80), (PORK, 90), ("Tomato products, canned, sauce", 120), (ONION, 10)], [("1 torta", 300)], "ahogada")
R("Tamal de pollo en salsa verde", "Platillos mexicanos", [("Masa harina, enriched, yellow", 50), ("Lard", 15), (CHKSHRED, 25), ("Sauce, salsa, verde, ready-to-serve", 25), ("Water, bottled, generic", 45)], [("1 tamal", 160)], "tamal verde tamales")
R("Tamal rojo de cerdo", "Platillos mexicanos", [("Masa harina, enriched, yellow", 50), ("Lard", 15), (PORK, 25), ("Sauce, enchilada, red, mild, ready to serve", 25), ("Water, bottled, generic", 45)], [("1 tamal", 160)], "tamal rojo tamales de puerco")
R("Tamal de dulce", "Platillos mexicanos", [("Masa harina, enriched, yellow", 50), ("Lard", 15), ("Sugars, granulated", 15), ("Raisins, seedless", 5), ("Water, bottled, generic", 45)], [("1 tamal", 130)], "tamal de dulce tamal rosa")
R("Guajolota (torta de tamal)", "Platillos mexicanos", [("Rolls, french", 70), ("Masa harina, enriched, yellow", 50), ("Lard", 15), (CHKSHRED, 25), ("Sauce, salsa, verde, ready-to-serve", 25), ("Water, bottled, generic", 45)], [("1 guajolota", 230)], "torta de tamal")
R("Pozole rojo", "Platillos mexicanos", [("Hominy, canned, white", 120), (PORK, 80), ("Soup, chicken broth, ready-to-serve", 200), ("Sauce, enchilada, red, mild, ready to serve", 30), (LETT, 15), ("Radishes, raw", 10), (ONION, 8)], [("1 plato", 463), ("1 plato grande", 650)], "pozole")
R("Pozole blanco de pollo", "Platillos mexicanos", [("Hominy, canned, white", 120), (CHKSHRED, 80), ("Soup, chicken broth, ready-to-serve", 230), (LETT, 15), ("Radishes, raw", 10)], [("1 plato", 455)], "pozole blanco")
R("Menudo", "Platillos mexicanos", [("Beef, variety meats and by-products, tripe, cooked, simmered", 120), ("Hominy, canned, white", 60), ("Soup, chicken broth, ready-to-serve", 250), ("Sauce, enchilada, red, mild, ready to serve", 30)], [("1 plato", 460)], "pancita mondongo")
R("Caldo de pollo", "Platillos mexicanos", [(CHKSHRED, 100), ("Soup, chicken broth, ready-to-serve", 250), ("Carrots, raw", 30), ("Squash, summer, zucchini, includes skin, raw", 30), ("Potatoes, boiled, cooked without skin, flesh, without salt", 40), (RICE, 30)], [("1 plato", 480)], "caldo de pollo")
R("Caldo de res", "Platillos mexicanos", [("Beef, shank crosscuts, separable lean only, trimmed to 1/4\" fat, choice, cooked, simmered", 120), ("Soup, beef broth or bouillon, canned, ready-to-serve", 250), ("Corn, sweet, yellow, cooked, boiled, drained, without salt", 50), ("Carrots, raw", 30), ("Cabbage, raw", 30), ("Potatoes, boiled, cooked without skin, flesh, without salt", 40)], [("1 plato", 520)], "cocido puchero")
R("Sopa de tortilla", "Platillos mexicanos", [("Snacks, tortilla chips, plain, white corn", 30), ("Soup, chicken broth, ready-to-serve", 220), (TOMATO, 40), (AVO, 25), (FRESCO, 15), (CREMA, 10)], [("1 plato", 340)], "sopa azteca")
R("Frijoles charros", "Platillos mexicanos", [("Beans, pinto, mature seeds, cooked, boiled, without salt", 170), ("Pork, cured, bacon, cooked, pan-fried", 10), ("Frankfurter, beef, pork, and turkey, fat free", 20), ("Sausage, pork, chorizo, link or ground, cooked, pan-fried", 10), (TOMATO, 30)], [("1 taza", 240)], "charros frijoles borrachos")
R("Tinga de pollo", "Platillos mexicanos", [(CHKSHRED, 100), (TOMATO, 50), (ONION, 25), ("Peppers, jalapeno, canned, solids and liquids", 5), (OIL, 5)], [("1/2 taza", 90), ("1 taza", 185)], "tinga")
R("Tostada de tinga", "Platillos mexicanos", [("Tostada shells, corn", 13), (BEANS, 25), (CHKSHRED, 35), (TOMATO, 10), (LETT, 10), (CREMA, 10), (FRESCO, 8)], [("1 tostada", 111), ("2 tostadas", 222)], "tostada")
R("Tostada de ceviche", "Platillos mexicanos", [("Tostada shells, corn", 13), ("Fish, tilapia, raw", 50), (TOMATO, 15), (ONION, 8), ("Lime juice, raw", 8), (AVO, 15), ("Salad dressing, mayonnaise, regular", 5)], [("1 tostada", 114)], "tostada de ceviche")
R("Sope", "Platillos mexicanos", [("Masa harina, enriched, yellow", 35), (OIL, 5), (BEANS, 30), (LETT, 10), (CREMA, 10), (FRESCO, 10), (SALSA, 10)], [("1 sope", 110), ("2 sopes", 220)], "sopes")
R("Huarache", "Platillos mexicanos", [("Masa harina, enriched, yellow", 70), (OIL, 8), (BEANS, 40), (BEEFSTEAK, 50), (FRESCO, 15), (SALSA, 20), (ONION, 8)], [("1 huarache", 211)], "huaraches")
R("Gordita de chicharrón", "Platillos mexicanos", [("Masa harina, enriched, yellow", 45), (OIL, 6), ("Snacks, pork skins, plain", 15), (SALSA, 20), ("Water, bottled, generic", 20)], [("1 gordita", 106)], "gorditas")
R("Tlacoyo", "Platillos mexicanos", [("Masa harina, enriched, yellow", 50), (BEANS, 30), ("Nopales, cooked, without salt", 30), (FRESCO, 10), (SALSA, 15)], [("1 tlacoyo", 135)], "tlacoyos")
R("Pambazo", "Platillos mexicanos", [("Rolls, french", 70), ("Potatoes, boiled, cooked without skin, flesh, without salt", 60), ("Sausage, pork, chorizo, link or ground, cooked, pan-fried", 30), ("Sauce, enchilada, red, mild, ready to serve", 30), (OIL, 8), (LETT, 10), (CREMA, 10)], [("1 pambazo", 218)], "pambazos")
R("Tacos de papa con chorizo", "Platillos mexicanos", [(TORT, 30), ("Potatoes, boiled, cooked without skin, flesh, without salt", 35), ("Sausage, pork, chorizo, link or ground, cooked, pan-fried", 12)], [("1 taco", 77), ("3 tacos", 231)], "papa con chorizo")
R("Chile relleno de queso", "Platillos mexicanos", [("Peppers, sweet, green, raw", 120), (OAX, 50), ("Egg, whole, raw, fresh", 30), ("Wheat flour, white, all-purpose, enriched, bleached", 8), (OIL, 15), ("Tomato products, canned, sauce", 60)], [("1 chile", 283)], "chiles rellenos")
R("Chiles en nogada", "Platillos mexicanos", [("Peppers, sweet, green, raw", 120), ("Beef, ground, 85% lean meat / 15% fat, crumbles, cooked", 60), ("Pork, fresh, ground, cooked", 30), ("Apples, raw, with skin (Includes foods for USDA's Food Distribution Program)", 25), ("Peaches, yellow, raw", 20), ("Nuts, walnuts, english", 25), ("Cheese, cream", 20), (CREMA, 30), ("Pomegranates, raw", 10)], [("1 chile", 340)], "nogada")
R("Mole con pollo", "Platillos mexicanos", [("Chicken, broilers or fryers, meat only, cooked, stewed", 150), ("Sauce, mole poblano, ready-to-serve", 125), ("Seeds, sesame seeds, whole, dried", 3)], [("1 pieza con mole", 278)], "mole poblano pollo en mole")
R("Cochinita pibil", "Platillos mexicanos", [(PORK, 100), ("Orange juice, raw", 15), (ONION, 10)], [("1/2 taza", 90), ("1 taco (relleno)", 40)], "cochinita")
R("Taco de cochinita", "Platillos mexicanos", [(TORT, 30), (PORK, 45), ("Orange juice, raw", 6), (ONION, 8)], [("1 taco", 89), ("3 tacos", 267)], "panucho tacos de cochinita")
R("Picadillo", "Platillos mexicanos", [("Beef, ground, 85% lean meat / 15% fat, crumbles, cooked", 100), ("Potatoes, boiled, cooked without skin, flesh, without salt", 40), ("Carrots, raw", 25), (TOMATO, 40), ("Peas, green, cooked, boiled, drained, without salt", 15)], [("1/2 taza", 110), ("1 taza", 220)], "picadillo")
R("Bistec a la mexicana", "Platillos mexicanos", [(BEEFSTEAK, 120), (TOMATO, 50), (ONION, 20), ("Peppers, jalapeno, raw", 8), (OIL, 5)], [("1 porción", 203)], "bistec en salsa")
R("Milanesa de pollo", "Platillos mexicanos", [(CHK, 120), ("Bread crumbs, dry, grated, plain", 20), ("Egg, whole, raw, fresh", 10), (OIL, 10)], [("1 milanesa", 160)], "milanesa empanizada")
R("Milanesa de res", "Platillos mexicanos", [(BEEFSTEAK, 120), ("Bread crumbs, dry, grated, plain", 20), ("Egg, whole, raw, fresh", 10), (OIL, 10)], [("1 milanesa", 160)], "milanesa")
R("Pollo en salsa verde", "Platillos mexicanos", [("Chicken, broilers or fryers, meat only, cooked, stewed", 150), ("Sauce, salsa, verde, ready-to-serve", 100)], [("1 pieza con salsa", 250)], "pollo verde")
R("Albóndigas en caldillo", "Platillos mexicanos", [("Beef, ground, 85% lean meat / 15% fat, crumbles, cooked", 100), (RICE, 15), ("Egg, whole, raw, fresh", 10), ("Tomato products, canned, sauce", 80), ("Carrots, raw", 20)], [("3 albóndigas con caldo", 225)], "albondigas")
R("Flautas de pollo (orden)", "Platillos mexicanos", [(TORT, 90), (CHKSHRED, 90), (OIL, 18), (CREMA, 30), (LETT, 30), (FRESCO, 15), (SALSA, 30)], [("Orden de 3", 303)], "flautas")
R("Nachos con queso", "Platillos mexicanos", [("Snacks, tortilla chips, plain, white corn", 80), ("Dip, salsa con queso, cheese and salsa- medium", 60), ("Peppers, jalapeno, canned, solids and liquids", 15)], [("1 orden", 155)], "nachos")
R("Elote con mayonesa y queso", "Platillos mexicanos", [("Corn, sweet, yellow, cooked, boiled, drained, without salt", 100), ("Salad dressing, mayonnaise, regular", 12), ("Cheese, cotija, solid", 8)], [("1 elote", 120)], "elote preparado")
R("Carne asada (plato)", "Platillos mexicanos", [(BEEFSTEAK, 150), (BEANS, 80), (RICE, 80), (AVO, 30), (TORT, 60)], [("1 plato", 400)], "plato de carne asada")
R("Arroz con pollo", "Platillos mexicanos", [(RICE, 150), (CHKSHRED, 100), ("Peas, green, cooked, boiled, drained, without salt", 20), ("Carrots, raw", 20), (OIL, 5)], [("1 plato", 295)], "arroz con pollo")
R("Ensalada de atún", "Platillos mexicanos", [("Fish, tuna, light, canned in water, drained solids", 100), ("Salad dressing, mayonnaise, regular", 15), (ONION, 10), (TOMATO, 20), ("Corn, sweet, yellow, canned, whole kernel, drained solids", 20)], [("1/2 taza", 85), ("1 taza", 165)], "atun preparado")
R("Ensalada de pollo", "Platillos mexicanos", [(CHKSHRED, 100), ("Salad dressing, mayonnaise, regular", 15), ("Celery, raw", 15), ("Apples, raw, with skin (Includes foods for USDA's Food Distribution Program)", 20)], [("1/2 taza", 75), ("1 taza", 150)], "pollo con mayonesa")
R("Tortas de papa", "Platillos mexicanos", [("Potatoes, boiled, cooked without skin, flesh, without salt", 100), (FRESCO, 20), ("Egg, whole, raw, fresh", 15), (OIL, 10)], [("1 torta", 72), ("2 tortas", 145)], "croquetas de papa")
R("Capirotada", "Platillos mexicanos", [("Rolls, french", 60), ("Sugars, brown", 30), ("Raisins, seedless", 10), ("Peanuts, all types, dry-roasted, with salt", 10), ("Cheese, mozzarella, whole milk", 10), ("Butter, salted", 8)], [("1 porción", 128)], "capirotada")

# ---------- Comida rápida ----------
F("Hamburguesa sencilla", "Comida rápida", "Fast foods, hamburger; single, regular patty; plain", [("1 hamburguesa", 90)], "hamburguesa")
F("Hamburguesa con queso", "Comida rápida", "Fast foods, cheeseburger; single, regular patty, with condiments", [("1 hamburguesa", 130)], "cheeseburger")
F("Hamburguesa doble con queso", "Comida rápida", "Fast foods, cheeseburger; double, regular patty; with condiments", [("1 hamburguesa", 165)], "big mac doble")
F("Pizza de pepperoni", "Comida rápida", "Pizza, pepperoni topping, regular crust, frozen, cooked", [("1 rebanada", 107), ("2 rebanadas", 214)], "pizza")
F("Pizza de queso", "Comida rápida", "Pizza, cheese topping, regular crust, frozen, cooked", [("1 rebanada", 107)], "pizza hawaiana")
F("Hot dog", "Comida rápida", "Fast foods, hotdog, plain", [("1 hot dog", 98)], "jocho")
F("Nuggets de pollo", "Comida rápida", "Fast foods, chicken tenders", [("6 piezas", 96), ("10 piezas", 160)], "nuggets tiras de pollo")
F("Sushi (rollo)", "Comida rápida", "Restaurant, Japanese, sushi with fish", [("1 rollo (8 piezas)", 240), ("4 piezas", 120)], "sushi")
F("Sándwich de jamón y queso", "Comida rápida", "Fast foods, submarine sandwich, ham on white bread with lettuce and tomato", [("1 sándwich", 220)], "sandwich")
F("Burrito comercial", "Comida rápida", "Fast foods, burrito, with beans, cheese, and beef", [("1 burrito", 230)], "burrito")
F("Ensalada César con pollo", "Comida rápida", "Fast foods, salad, vegetable, tossed, without dressing, with chicken", [("1 plato", 218)], "ensalada cesar")
F("Ramen instantáneo", "Comida rápida", "Soup, ramen noodle, any flavor, dry", [("1 vaso / paquete", 64)], "maruchan sopa instantanea")
F("Papas a la francesa (fast food)", "Comida rápida", "Fast foods, potato, french fried in vegetable oil", [("Chicas", 71), ("Medianas", 117), ("Grandes", 154)], "papas mcdonalds")
F("Arroz frito (comida china)", "Comida rápida", "Restaurant, Chinese, fried rice, without meat", [("1 taza", 137)], "arroz frito")
F("Pollo a la naranja", "Comida rápida", "Restaurant, Chinese, orange chicken", [("1 taza", 146)], "comida china")
F("Lasaña", "Comida rápida", "Lasagna, cheese, frozen, prepared", [("1 porción", 250)], "lasagna")
F("Espagueti a la boloñesa", "Comida rápida", "Spaghetti, with meat sauce, frozen entree", [("1 plato", 280)], "spaghetti bolognesa")

# ---------- names as they appear in this copy of SR Legacy ----------
REMAP = {
 "Alcoholic beverage, beer, regular, all": "Alcoholic beverage, beer, all",
 "Alcoholic beverage, distilled, all (gin, rum, vodka, whiskey) 80 proof": "Alcoholic beverage, distilled, vodka, 80 proof",
 "Apples, raw, with skin (Includes foods for USDA's Food Distribution Program)": "Apples, raw, with skin",
 "Avocados, raw, all commercial varieties": "Avocados, raw",
 "Bagels, plain, enriched, with calcium propionate (includes onion, poppy, sesame)": "Bagels, plain, with calcium propionate",
 "Beans, black, mature seeds, cooked, boiled, without salt": "Beans, black, mature seeds, cooked, boiled",
 "Beans, pinto, mature seeds, cooked, boiled, without salt": "Beans, pinto, mature seeds, cooked, boiled",
 "Beans, snap, green, cooked, boiled, drained, without salt": "Beans, snap, green, cooked, boiled",
 "Beef, brisket, flat half, separable lean and fat, trimmed to 1/8\" fat, all grades, cooked, braised": "Beef, brisket, flat half, cooked, braised",
 "Beef, chuck, arm pot roast, separable lean only, trimmed to 0\" fat, all grades, cooked, braised": "Beef, chuck, arm pot roast, cooked, braised",
 "Beef, flank, steak, separable lean and fat, trimmed to 0\" fat, choice, cooked, broiled": "Beef, flank, steak, cooked, broiled",
 "Beef, ground, 80% lean meat / 20% fat, patty, cooked, broiled": "Beef, ground, 80% lean meat / 20% fat, patty, cooked",
 "Beef, shank crosscuts, separable lean only, trimmed to 1/4\" fat, choice, cooked, simmered": "Beef, shank crosscuts, cooked, simmered",
 "Beef, short loin, t-bone steak, separable lean and fat, trimmed to 1/8\" fat, all grades, cooked, grilled": "Beef, short loin, t-bone steak, cooked, grilled",
 "Beef, top sirloin, steak, separable lean and fat, trimmed to 1/8\" fat, all grades, cooked, broiled": "Beef, top sirloin, steak, cooked, broiled",
 "Beverages, carbonated, club soda": "AGUA",
 "Beverages, carbonated, cola, regular": "Beverages, carbonated, cola",
 "Beverages, carbonated, cola, without caffeine, low calorie": "Beverages, carbonated, low calorie, cola or pepper-type, with aspartame",
 "Beverages, coconut milk, sweetened, fortified with calcium, vitamins A, B12, D2": "Beverages, coconut milk, sweetened, fortified with calcium, vitamins A",
 "Beverages, sports drink, ready-to-drink": "Beverages, COCA-COLA, POWERADE, lemon-lime flavored, ready-to-drink",
 "Beverages, water, tap, drinking": "AGUA",
 "Water, bottled, generic": "AGUA",
 "Beverages, yogurt drink, Kefir, plain": "Kefir",
 "Bread crumbs, dry, grated, plain": "Bread, crumbs, dry, grated, plain",
 "Bread, pita, white, enriched": "Bread, pita, white",
 "Bread, white, commercially prepared (includes soft bread crumbs)": "Bread, white",
 "Bread, whole-wheat, commercially prepared": "Bread, whole-wheat",
 "Candies, marzipan": "Marzipan",
 "Cereals ready-to-eat, KELLOGG, KELLOGG'S Corn Flakes": "Cereals ready-to-eat, RALSTON Corn Flakes",
 "Chard, swiss, cooked, boiled, drained, without salt": "Chard, swiss, cooked, boiled, drained",
 "Chayote, fruit, cooked, boiled, drained, without salt": "Chayote, fruit, cooked, boiled, drained",
 "Cheese, cotija, solid": "Cheese, mexican, queso cotija",
 "Cheese, fresco": "Cheese, fresh, queso fresco",
 "Cheese, queso blanco": "Cheese, white, queso blanco",
 "Cheesecake commercially prepared": "Cake, cheesecake",
 "Chicken, broilers or fryers, breast, meat and skin, cooked, fried, batter": "Chicken, meat and skin, cooked, fried, batter",
 "Chicken, broilers or fryers, breast, meat only, cooked, roasted": "Chicken, breast, meat only, cooked, roasted",
 "Chicken, broilers or fryers, drumstick, meat and skin, cooked, roasted": "Chicken, drumstick, meat and skin, cooked, roasted",
 "Chicken, broilers or fryers, meat and skin, cooked, roasted": "Chicken, meat and skin, cooked, roasted",
 "Chicken, broilers or fryers, meat only, cooked, stewed": "Chicken, meat only, cooked, stewed",
 "Chicken, broilers or fryers, thigh, meat only, cooked, roasted": "Chicken, thigh, meat only, cooked, roasted",
 "Chicken, broilers or fryers, wing, meat and skin, cooked, roasted": "Chicken, wing, meat and skin, cooked, roasted",
 "Chickpeas (garbanzo beans, bengal gram), mature seeds, cooked, boiled, without salt": "Chickpeas (garbanzo beans, bengal gram), mature seeds, cooked, boiled",
 "Cookies, chocolate chip, commercially prepared, regular, higher fat, enriched": "Cookies, chocolate chip, higher fat",
 "Cookies, chocolate sandwich, with creme filling, regular": "Cookies, chocolate sandwich, with creme filling",
 "Corn, sweet, yellow, canned, whole kernel, drained solids": "Corn, sweet, yellow, canned, drained solids",
 "Corn, sweet, yellow, cooked, boiled, drained, without salt": "Corn, sweet, yellow, cooked, boiled",
 "Crackers, saltines (includes oyster, soda, soup)": "Crackers, saltines",
 "Cream, half and half": "Cream, fluid, half and half",
 "Danish pastry, fruit, enriched (includes apple, cinnamon, raisin, lemon, raspberry, strawberry)": "Danish pastry, fruit",
 "Doughnuts, yeast-leavened, glazed, enriched (includes honey buns)": "Doughnuts, yeast-leavened, glazed",
 "Fast foods, cheeseburger; double, regular patty; with condiments": "Fast foods, cheeseburger, double, regular patty, with condiments",
 "Fast foods, cheeseburger; single, regular patty, with condiments": "Fast foods, cheeseburger, single, regular patty, with condiments",
 "Fast foods, hamburger; single, regular patty; plain": "Fast foods, hamburger, single, regular patty, plain",
 "Fish, salmon, Atlantic, farmed, cooked, dry heat": "Fish, salmon, Atlantic, farmed, cooked",
 "Ice pops": "Frozen novelties, juice type, POPSICLE SCRIBBLERS",
 "Lamb, domestic, leg, whole (shank and sirloin), separable lean and fat, trimmed to 1/4\" fat, choice, cooked, roasted": "Lamb, leg, whole (shank and sirloin), cooked, roasted",
 "Lettuce, iceberg (includes crisphead types), raw": "Lettuce, iceberg, raw",
 "Mamey sapote, (marmalade plum), raw": "Sapote, mamey, raw",
 "Masa harina, enriched, yellow": "Corn flour, yellow, masa",
 "Milk, canned, evaporated, without added vitamin A and vitamin D": "Milk, canned, evaporated, with added vitamin D and without added vitamin A",
 "Milk, chocolate, fluid, commercial, whole, with added vitamin A and vitamin D": "Milk, chocolate, fluid, commercial, whole",
 "Mushrooms, white, cooked, boiled, drained, without salt": "Mushrooms, white, cooked, boiled, drained",
 "Oranges, raw, all commercial varieties": "Oranges, raw",
 "Pancakes, plain, prepared from recipe": "Pancakes, plain",
 "Pasta, cooked, enriched, without added salt": "Pasta, cooked, without added salt",
 "Peach nectar, canned, without added ascorbic acid": "Peach nectar, canned, with added ascorbic acid",
 "Peas, green, cooked, boiled, drained, without salt": "Peas, green, cooked, boiled, drained",
 "Pineapple, raw, all varieties": "Pineapple, raw",
 "Pork, cured, bacon, cooked, pan-fried": "Pork, cured, bacon, pre-sliced, cooked",
 "Pork, fresh, loin, center loin (chops), bone-in, separable lean and fat, cooked, broiled": "Pork, fresh, loin, center rib (chops), bone-in",
 "Pork, fresh, loin, tenderloin, separable lean only, cooked, roasted": "Pork, fresh, loin, tenderloin, cooked",
 "Pork, fresh, shoulder, (Boston butt), blade (steaks), separable lean and fat, cooked, braised": "Pork, fresh, shoulder, (Boston butt), blade (steaks)",
 "Pork, fresh, spareribs, separable lean and fat, cooked, braised": "Pork, fresh, spareribs, cooked, braised",
 "Potatoes, french fried, all types, salt not added in processing, frozen, oven-heated": "Potatoes, french fried, all types, salt not added in processing, frozen",
 "Raisins, seedless": "Raisins, dark, seedless",
 "Rice pudding, ready-to-eat": "Restaurant, Latino, arroz con leche (rice pudding)",
 "Rice, white, long-grain, regular, enriched, cooked": "Rice, white, long-grain, cooked without salt",
 "Rolls, hard (includes kaiser)": "Rolls, hard",
 "Salad dressing, mayonnaise, regular": "Salad dressing, mayonnaise",
 "Salad dressing, ranch dressing, regular": "Salad dressing, ranch dressing",
 "Sauce, mole poblano, ready-to-serve": "@Mole (salsa)",
 "Sausage, pork, chorizo, link or ground, cooked, pan-fried": "Sausage, pork, chorizo, link or ground, raw",
 "Snacks, granola bar, chocolate chip, with nuts": "Snacks, granola bars, soft, uncoated, chocolate chip",
 "Snacks, tortilla chips, plain, white corn": "Snacks, tortilla chips, plain, white corn, salted",
 "Soup, beef broth or bouillon, canned, ready-to-serve": "Soup, beef broth or bouillon canned, ready-to-serve",
 "Spaghetti, with meat sauce, frozen entree": "Spaghetti with meat sauce, frozen entree",
 "Squash, summer, all varieties, raw": "Squash, summer, raw",
 "Squash, summer, zucchini, includes skin, cooked, boiled, drained, without salt": "Squash, summer, zucchini, cooked, boiled",
 "Squash, summer, zucchini, includes skin, raw": "Squash, summer, zucchini, raw",
 "Surimi": "Fish, surimi",
 "Tomatoes, red, ripe, raw, year round average": "Tomatoes, red, ripe, raw",
 "Vegetables, mixed, frozen, cooked, boiled, drained, without salt": "Vegetables, mixed, frozen, cooked, boiled",
 "Waffles, plain, prepared from recipe": "Waffles, plain",
 "Wheat flour, white, all-purpose, enriched, bleached": "Wheat flour, white, all-purpose",
 "Yogurt, fruit, low fat, 9 grams protein per 8 ounce": "Yogurt, fruit, low fat, 9 g protein/8 oz",
}

# foods that are not in the table: built from their usual ingredients
def _replace(name, **kw):
    for i, f in enumerate(FOODS):
        if f["n"] == name:
            FOODS[i] = dict(f, **kw); FOODS[i].pop("usda", None); return
_replace("Mole (salsa)", parts=[("Peppers, ancho, dried", 6), ("Baking chocolate, mexican, squares", 4), ("Peanuts, all types, dry-roasted, with salt", 4),
         ("Seeds, sesame seeds, whole, dried", 3), ("Oil, corn, peanut, and olive", 6), ("Tortillas, ready-to-bake or -fry, corn", 3), ("Soup, chicken broth, ready-to-serve", 74)])
_replace("Sushi (rollo)", parts=[("Sushi rice (cooked)", 150), ("Fish, salmon, Atlantic, farmed, raw", 40), ("Avocados, raw", 25), ("Cucumber, with peel, raw", 15), ("Cheese, cream", 10)])
_replace("Hot dog", parts=[("Rolls, hamburger or hotdog, plain", 50), ("Frankfurter, meat", 45), ("Catsup", 8), ("Mustard, prepared, yellow", 5)])
_replace("Churro", parts=[("Wheat flour, white, all-purpose", 35), ("AGUA", 30), ("Oil, corn, peanut, and olive", 22), ("Sugars, granulated", 13)])
_replace("Licuado de plátano", parts=[("Milk, whole, 3.25% milkfat, with added vitamin D", 240), ("Bananas, raw", 100), ("Sugars, granulated", 8)])
_replace("Ensalada César con pollo", parts=[("Lettuce, cos or romaine, raw", 120), ("Chicken, breast, meat only, cooked, roasted", 90), ("Cheese, parmesan, grated", 10), ("Salad dressing, caesar dressing", 25), ("Croutons, plain", 15)])
_replace("Agua natural", parts=[("AGUA", 100)])
REMAP["Beverages, yogurt drink, Kefir, plain"] = "Kefir, lowfat, plain, LIFEWAY"
_replace("Mazapán", parts=[("Peanuts, all types, dry-roasted, with salt", 55), ("Sugars, powdered", 45)])  # mazapán mexicano: cacahuate y azúcar
for i, f in enumerate(FOODS):
    if f["n"] == "Sushi (rollo)":
        FOODS[i]["parts"] = [("Rice, white, medium-grain, cooked", 145), ("Sugars, granulated", 5)] + f["parts"][1:]

# ======================= segunda tanda =======================
# Verduras
F("Berenjena", "Verduras", "Eggplant, raw", [("1 taza en cubos", 82)], "berenjena")
F("Espárragos", "Verduras", "Asparagus, cooked, boiled, drained", [("6 espárragos", 90)], "esparrago")
F("Poro", "Verduras", "Leeks, (bulb and lower leaf-portion), raw", [("1/2 taza", 45)], "puerro")
F("Rábanos", "Verduras", "Radishes, raw", [("5 rábanos", 25)], "rabano")
F("Cilantro", "Verduras", CIL, [("1 cucharada", 1), ("1/4 taza", 4)], "cilantro perejil")
F("Chile habanero", "Verduras", "Peppers, hot chili, red, raw", [("1 chile", 8)], "habanero")
F("Chile chipotle en adobo", "Verduras", "Peppers, chipotle, canned, in adobo sauce", [("1 chile", 15)], "chipotle")
F("Champiñones crudos", "Verduras", "Mushrooms, white, raw", [("1 taza", 70)], "champinones")
F("Germen de soya", "Verduras", "Mung beans, mature seeds, sprouted, raw", [("1 taza", 104)], "germinado")
F("Kale", "Verduras", "Kale, raw", [("1 taza", 21)], "col rizada")
F("Arúgula", "Verduras", "Arugula, raw", [("1 taza", 20)], "rucula")
F("Calabaza de castilla cocida", "Verduras", "Pumpkin, cooked, boiled, drained, without salt", [("1 taza", 245)], "calabaza dulce")
F("Zanahoria cocida", "Verduras", "Carrots, cooked, boiled, drained, without salt", [("1/2 taza", 78)], "zanahoria cocida")
F("Jugo verde", "Bebidas", "Vegetable juice cocktail, canned", [("1 vaso (240 ml)", 242)], "jugo de verduras v8", "ml")
# Frutas
F("Higos", "Frutas", "Figs, raw", [("1 higo", 50)], "higo")
F("Chabacano", "Frutas", "Apricots, raw", [("1 pieza", 35)], "albaricoque")
F("Cerezas", "Frutas", "Cherries, sweet, raw", [("10 cerezas", 68)], "cereza")
F("Nectarina", "Frutas", "Nectarines, raw", [("1 pieza", 142)], "nectarina")
F("Maracuyá", "Frutas", "Passion-fruit, (granadilla), purple, raw", [("1 pieza", 18)], "fruta de la pasion")
F("Plátano macho cocido", "Frutas", "Plantains, yellow, raw", [("1/2 plátano", 90)], "platano macho hervido")
F("Lichis", "Frutas", "Litchis, raw", [("10 piezas", 96)], "lichi")
F("Pitahaya", "Frutas", "Pitanga, (surinam-cherry), raw", [("1/2 pieza", 100)], "pitaya fruta del dragon")
F("Mango en almíbar", "Frutas", "Mangos, raw", [("1/2 taza", 120)], "")
F("Durazno en almíbar", "Frutas", "Peaches, canned, heavy syrup pack, solids and liquids", [("1/2 taza", 131)], "duraznos en almibar")
F("Coctel de frutas en lata", "Frutas", "Fruit cocktail, (peach and pineapple and pear and grape and cherry), canned, heavy syrup, solids and liquids", [("1/2 taza", 124)], "")
F("Agua de coco", "Bebidas", "Nuts, coconut water (liquid from coconuts)", [("1 vaso (240 ml)", 240)], "coco", "ml")
# Carnes y antojitos de carne
F("Lengua de res", "Carnes", "Beef, variety meats and by-products, tongue, cooked, simmered", [("1 taco (relleno)", 40), ("100 g", 100)], "lengua")
F("Birria de chivo", "Carnes", "Game meat, goat, cooked, roasted", [("1 taco (relleno)", 45), ("1 plato", 200)], "chivo cabrito")
F("Pavo molido", "Pollo y pavo", "Turkey, Ground, cooked", [("100 g", 100), ("1/2 taza", 70)], "pavo")
F("Hígado de pollo", "Pollo y pavo", "Chicken, liver, all classes, cooked, simmered", [("1 porción", 100)], "higaditos")
F("Molleja de pollo", "Pollo y pavo", "Chicken, gizzard, all classes, cooked, simmered", [("1 porción", 100)], "mollejas")
F("Atún fresco", "Pescados y mariscos", "Fish, tuna, yellowfin, fresh, cooked", [("1 filete (120 g)", 120)], "atun aleta amarilla")
F("Trucha", "Pescados y mariscos", "Fish, trout, rainbow, farmed, cooked", [("1 pieza (150 g)", 150)], "trucha")
F("Calamares fritos", "Pescados y mariscos", "Mollusks, squid, mixed species, cooked, fried", [("1 porción", 100)], "calamar")
F("Mojarra frita", "Pescados y mariscos", "Fish, tilapia, cooked, dry heat", [("1 pieza (200 g)", 200)], "mojarra")
F("Huachinango", "Pescados y mariscos", "Fish, snapper, mixed species, cooked, dry heat", [("1 filete (150 g)", 150)], "pargo")
F("Cangrejo / jaiba", "Pescados y mariscos", "Crustaceans, crab, blue, cooked, moist heat", [("1/2 taza", 70)], "jaiba cangrejo")
# Cereales, panadería, botanas
F("Cereal de salvado", "Cereales y granos", "Cereals ready-to-eat, POST Bran Flakes", [("1 taza", 40)], "all bran fibra")
F("Cereal azucarado", "Cereales y granos", "Cereals ready-to-eat, MALT-O-MEAL, Frosted Flakes", [("1 taza", 31)], "zucaritas froot loops")
F("Galletas de arroz", "Cereales y granos", "Snacks, rice cakes, brown rice, plain, unsalted", [("1 galleta", 9), ("3 galletas", 27)], "rice cakes")
F("Totopos de nacho (sabor queso)", "Dulces y botanas", "Snacks, tortilla chips, nacho cheese", [("1 bolsa chica (45 g)", 45)], "doritos")
F("Cacahuates japoneses", "Dulces y botanas", "Snacks, peanuts, coated", [("1 bolsa chica (50 g)", 50)], "japoneses")
F("Panquécito / muffin", "Dulces y botanas", "Muffins, blueberry", [("1 panquecito", 57)], "muffin panque")
F("Panqué", "Dulces y botanas", "Cake, pound, commercially prepared, butter (includes fresh and frozen)", [("1 rebanada", 30)], "panque marmoleado")
F("Rol de canela", "Dulces y botanas", "Sweet rolls, cinnamon, commercially prepared with raisins", [("1 rol", 60)], "rol de canela")
F("Pastel de vainilla", "Dulces y botanas", "Cake, yellow, commercially prepared, with chocolate frosting", [("1 rebanada", 64)], "pastel tres leches")
F("Pay de manzana", "Dulces y botanas", "Pie, apple, commercially prepared, enriched flour", [("1 rebanada", 125)], "pay de manzana")
F("Brownie", "Dulces y botanas", "Brownies, commercially prepared", [("1 brownie", 56)], "brownie")
F("Caramelo macizo", "Dulces y botanas", "Candies, hard", [("1 caramelo", 6), ("1 paleta", 10)], "dulce paleta de caramelo")
F("Galletas de avena", "Dulces y botanas", "Cookies, oatmeal, commercially prepared, regular", [("1 galleta", 25)], "galletas de avena")
F("Malvaviscos", "Dulces y botanas", "Candies, marshmallows", [("5 piezas", 35)], "bombones")
F("Cacahuates garapiñados", "Dulces y botanas", "Peanuts, all types, dry-roasted, with salt", [("1 bolsita (40 g)", 40)], "garapinados")
F("Palomitas con mantequilla", "Dulces y botanas", "Snacks, popcorn, microwave, regular (butter) flavor, made with partially hydrogenated oil", [("1 bolsa (75 g)", 75), ("1 taza", 11)], "palomitas cine")
# Bebidas
R("Café de olla", "Bebidas", [("Beverages, coffee, brewed, prepared with tap water", 240), ("Sugars, brown", 12)], [("1 taza (240 ml)", 252)], "cafe de olla", "ml")
R("Chocolate de agua", "Bebidas", [("AGUA", 220), ("Baking chocolate, mexican, squares", 25)], [("1 taza", 245)], "chocolate abuelita con agua", "ml")
R("Champurrado", "Bebidas", [("Milk, whole, 3.25% milkfat, with added vitamin D", 150), ("AGUA", 80), ("Corn flour, yellow, masa", 15), ("Baking chocolate, mexican, squares", 15), ("Sugars, brown", 10)], [("1 taza (240 ml)", 270)], "atole de chocolate", "ml")
R("Atole de maíz", "Bebidas", [("Milk, whole, 3.25% milkfat, with added vitamin D", 150), ("AGUA", 90), ("Corn flour, yellow, masa", 15), ("Sugars, granulated", 15)], [("1 taza (240 ml)", 270)], "atole blanco atole de vainilla", "ml")
R("Licuado de fresa", "Bebidas", [("Milk, whole, 3.25% milkfat, with added vitamin D", 240), ("Strawberries, raw", 100), ("Sugars, granulated", 8)], [("1 vaso (300 ml)", 348)], "licuado", "ml")
R("Licuado de proteína", "Bebidas", [("Milk, lowfat, fluid, 1% milkfat, with added vitamin A and vitamin D", 240), ("Beverages, Whey protein powder isolate", 30), ("Bananas, raw", 60)], [("1 vaso", 330)], "batido de proteina", "ml")
R("Michelada", "Bebidas", [("Alcoholic beverage, beer, all", 355), ("Lime juice, raw", 20), ("Sauce, hot chile, sriracha", 8)], [("1 tarro", 383)], "michelada chelada", "ml")
R("Margarita", "Bebidas", [("Alcoholic beverage, distilled, vodka, 80 proof", 45), ("Lime juice, raw", 30), ("Sugars, granulated", 15)], [("1 copa", 90)], "margarita coctel", "ml")
R("Agua de horchata casera", "Bebidas", [("AGUA", 220), ("Rice, white, long-grain, cooked without salt", 20), ("Sugars, granulated", 20), ("Milk, canned, evaporated, with added vitamin D and without added vitamin A", 20)], [("1 vaso (300 ml)", 280)], "horchata de arroz", "ml")
R("Agua de jamaica casera", "Bebidas", [("AGUA", 280), ("Sugars, granulated", 20)], [("1 vaso (300 ml)", 300)], "jamaica tamarindo agua fresca", "ml")
# Más platillos mexicanos
R("Taco de lengua", "Platillos mexicanos", [(TORT, 30), ("Beef, variety meats and by-products, tongue, cooked, simmered", 45), (ONION, 8), (CIL, 2)], [("1 taco", 85), ("3 tacos", 255)], "tacos de lengua")
R("Taco de birria", "Platillos mexicanos", [(TORT, 30), ("Game meat, goat, cooked, roasted", 45), (OIL, 4), (ONION, 8)], [("1 taco", 87), ("3 tacos", 261)], "tacos de birria quesabirria")
R("Birria (plato con consomé)", "Platillos mexicanos", [("Game meat, goat, cooked, roasted", 180), ("Soup, beef broth or bouillon canned, ready-to-serve", 200), ("Sauce, enchilada, red, mild, ready to serve", 40), (ONION, 10)], [("1 plato", 430)], "birria consome")
R("Quesabirria", "Platillos mexicanos", [(TORT, 30), ("Game meat, goat, cooked, roasted", 40), (OAX, 25), (OIL, 5)], [("1 quesabirria", 100), ("3 quesabirrias", 300)], "quesabirrias")
R("Taco de tripa", "Platillos mexicanos", [(TORT, 30), ("Beef, variety meats and by-products, tripe, cooked, simmered", 40), (OIL, 8), (ONION, 8)], [("1 taco", 86)], "tacos de tripita")
R("Taco de cabeza", "Platillos mexicanos", [(TORT, 30), ("Beef, variety meats and by-products, tongue, cooked, simmered", 20), ("Beef, chuck, arm pot roast, cooked, braised", 25), (ONION, 8)], [("1 taco", 83)], "tacos de cabeza maciza")
R("Taco de chorizo", "Platillos mexicanos", [(TORT, 30), ("Sausage, pork, chorizo, link or ground, raw", 35), (ONION, 8)], [("1 taco", 73)], "tacos de chorizo")
R("Taco de bistec", "Platillos mexicanos", [(TORT, 30), (BEEFSTEAK, 45), (ONION, 8), (OIL, 3)], [("1 taco", 86)], "tacos de bistec")
R("Taco de camarón", "Platillos mexicanos", [(TORT, 30), ("Crustaceans, shrimp, cooked", 45), ("Cabbage, raw", 15), ("Salad dressing, mayonnaise", 8), (OIL, 5)], [("1 taco", 103)], "tacos de camaron gobernador")
R("Taco de frijol con queso", "Platillos mexicanos", [(TORT, 30), (BEANS, 40), (FRESCO, 10)], [("1 taco", 80)], "taco de frijoles")
R("Aguachile", "Platillos mexicanos", [("Crustaceans, shrimp, raw", 150), ("Cucumber, with peel, raw", 60), (ONION, 25), ("Lime juice, raw", 40), ("Peppers, serrano, raw", 10)], [("1 plato", 285)], "aguachile verde")
R("Camarones a la diabla", "Platillos mexicanos", [("Crustaceans, shrimp, cooked", 150), ("Tomato products, canned, sauce", 80), ("Peppers, chipotle, canned, in adobo sauce", 15), ("Butter, salted", 10)], [("1 plato", 255)], "camarones diabla")
R("Camarones al mojo de ajo", "Platillos mexicanos", [("Crustaceans, shrimp, cooked", 150), ("Butter, salted", 15), ("Garlic, raw", 10)], [("1 plato", 175)], "mojo de ajo")
R("Pescado a la veracruzana", "Platillos mexicanos", [("Fish, snapper, mixed species, cooked, dry heat", 150), (TOMATO, 80), ("Olives, ripe, canned (small-extra large)", 15), (ONION, 20), ("Oil, corn, peanut, and olive", 8)], [("1 plato", 273)], "veracruzana")
R("Filete empanizado con ensalada", "Platillos mexicanos", [("Fish, fish sticks, frozen, prepared", 130), ("Lettuce, cos or romaine, raw", 60), (TOMATO, 40)], [("1 plato", 230)], "pescado empanizado")
R("Chilorio", "Platillos mexicanos", [(PORK, 100), ("Peppers, ancho, dried", 8), (OIL, 5)], [("1/2 taza", 90), ("1 taco (relleno)", 40)], "chilorio")
R("Discada", "Platillos mexicanos", [("Beef, top sirloin, steak, cooked, broiled", 50), ("Pork, fresh, shoulder, (Boston butt), blade (steaks)", 30), ("Sausage, pork, chorizo, link or ground, raw", 15), ("Pork, cured, bacon, pre-sliced, cooked", 10), ("Frankfurter, meat", 15), (ONION, 15), (TOMATO, 15)], [("1 taco (relleno)", 50), ("1 plato", 200)], "discada norteña")
R("Carne en su jugo", "Platillos mexicanos", [("Beef, top sirloin, steak, cooked, broiled", 120), ("Soup, beef broth or bouillon canned, ready-to-serve", 220), ("Beans, pinto, mature seeds, cooked, boiled", 60), ("Pork, cured, bacon, pre-sliced, cooked", 10)], [("1 plato", 410)], "carne en su jugo")
R("Caldo tlalpeño", "Platillos mexicanos", [("Chicken, meat only, cooked, stewed", 80), ("Soup, chicken broth, ready-to-serve", 250), ("Chickpeas (garbanzo beans, bengal gram), mature seeds, cooked, boiled", 40), ("Carrots, raw", 30), (AVO, 25), ("Peppers, chipotle, canned, in adobo sauce", 8)], [("1 plato", 433)], "tlalpeno")
R("Sopa de lentejas", "Platillos mexicanos", [("Lentils, mature seeds, cooked, boiled, without salt", 150), ("Soup, chicken broth, ready-to-serve", 150), (TOMATO, 30), ("Carrots, raw", 20), (OIL, 4)], [("1 plato", 354)], "lentejas guisadas")
R("Sopa de verduras", "Platillos mexicanos", [("Vegetables, mixed, frozen, cooked, boiled", 120), ("Soup, chicken broth, ready-to-serve", 220), ("Potatoes, boiled, cooked without skin, flesh, without salt", 40)], [("1 plato", 380)], "caldo de verduras")
R("Crema de elote", "Platillos mexicanos", [("Corn, sweet, yellow, cooked, boiled", 100), ("Milk, whole, 3.25% milkfat, with added vitamin D", 120), ("Butter, salted", 8), ("Cream, fluid, half and half", 20)], [("1 plato", 248)], "crema de verduras")
R("Frijoles puercos", "Platillos mexicanos", [(BEANS, 150), ("Sausage, pork, chorizo, link or ground, raw", 20), ("Lard", 6), ("Cheese, monterey", 15)], [("1/2 taza", 95)], "frijoles puercos")
R("Empanada de carne", "Platillos mexicanos", [("Wheat flour, white, all-purpose", 45), ("Lard", 10), ("Beef, ground, 85% lean meat / 15% fat, crumbles, cooked", 40), (OIL, 6)], [("1 empanada", 101)], "empanadas")
R("Empanada de queso (frita)", "Platillos mexicanos", [("Corn flour, yellow, masa", 40), (OAX, 30), (OIL, 10)], [("1 empanada", 80)], "quesadilla frita empanada")
R("Enchiladas potosinas", "Platillos mexicanos", [("Corn flour, yellow, masa", 60), ("Peppers, ancho, dried", 4), (FRESCO, 40), (OIL, 12), (CREMA, 15)], [("Orden de 4", 131)], "potosinas")
R("Papadzules", "Platillos mexicanos", [(TORT, 90), ("Egg, whole, cooked, hard-boiled", 60), ("Seeds, pumpkin and squash seed kernels, dried", 30), ("Tomato products, canned, sauce", 50)], [("Orden de 3", 230)], "papadzul")
R("Panucho", "Platillos mexicanos", [(TORT, 35), (BEANS, 20), ("Chicken, meat only, cooked, stewed", 30), (OIL, 6), (ONION, 8)], [("1 panucho", 99)], "panuchos salbutes")
R("Garnachas", "Platillos mexicanos", [("Corn flour, yellow, masa", 25), (OIL, 6), ("Beef, chuck, arm pot roast, cooked, braised", 20), (SALSA, 10), ("Cheese, mexican, queso cotija", 4)], [("1 garnacha", 65), ("5 garnachas", 325)], "garnacha")
R("Chalupas poblanas", "Platillos mexicanos", [(TORT, 30), (OIL, 8), (CHKSHRED, 20), (SALSA, 20), (ONION, 6)], [("1 chalupa", 84), ("4 chalupas", 336)], "chalupas")
R("Tostada de pata", "Platillos mexicanos", [("Tostada shells, corn", 13), (BEANS, 20), ("Beef, variety meats and by-products, tripe, cooked, simmered", 30), (LETT, 10), (CREMA, 10)], [("1 tostada", 83)], "pata de res")
R("Elote asado", "Platillos mexicanos", [("Corn, sweet, yellow, cooked, boiled", 100), ("Butter, salted", 5), ("Lime juice, raw", 3)], [("1 elote", 108)], "elote asado")
R("Ensalada de nopales", "Platillos mexicanos", [("Nopales, cooked, without salt", 120), (TOMATO, 40), (ONION, 15), (FRESCO, 20), (CIL, 3)], [("1 taza", 198)], "nopales a la mexicana")
R("Calabacitas a la mexicana", "Platillos mexicanos", [("Squash, summer, zucchini, cooked, boiled", 150), (TOMATO, 40), (ONION, 15), ("Corn, sweet, yellow, cooked, boiled", 30), (OIL, 5)], [("1 taza", 240)], "calabacitas guisadas")
R("Rajas con crema", "Platillos mexicanos", [("Peppers, sweet, green, raw", 100), (CREMA, 40), ("Corn, sweet, yellow, cooked, boiled", 30), (ONION, 15), (OIL, 5)], [("1/2 taza", 95)], "rajas poblanas")
R("Chicharrón en salsa verde", "Platillos mexicanos", [("Snacks, pork skins, plain", 40), ("Sauce, salsa, verde, ready-to-serve", 120)], [("1/2 taza", 100)], "chicharron en salsa")
R("Bisteces encebollados", "Platillos mexicanos", [(BEEFSTEAK, 120), (ONION, 50), (OIL, 6)], [("1 porción", 176)], "encebollado")
R("Tacos de nopal con queso", "Platillos mexicanos", [(TORT, 30), ("Nopales, cooked, without salt", 40), (FRESCO, 15)], [("1 taco", 85)], "nopal asado")
R("Hot cakes con mantequilla y miel", "Platillos mexicanos", [("Pancakes, plain", 120), ("Butter, salted", 10), ("Honey", 21)], [("3 hot cakes", 151)], "hotcakes con miel")
R("Pan francés", "Platillos mexicanos", [("Bread, white", 60), ("Egg, whole, raw, fresh", 30), ("Milk, whole, 3.25% milkfat, with added vitamin D", 30), ("Butter, salted", 8)], [("2 rebanadas", 128)], "french toast")
R("Sandwich de atún", "Platillos mexicanos", [("Bread, white", 54), ("Fish, tuna, light, canned in water, drained solids", 60), ("Salad dressing, mayonnaise", 12), (LETT, 15), (TOMATO, 20)], [("1 sándwich", 161)], "sandwich de atun")
R("Ensalada de manzana", "Platillos mexicanos", [("Apples, raw, with skin", 80), (CREMA, 25), ("Milk, canned, condensed, sweetened", 15), ("Nuts, walnuts, english", 10), ("Raisins, dark, seedless", 8)], [("1/2 taza", 138)], "ensalada de navidad")
R("Bowl de avena con fruta", "Platillos mexicanos", [("Cereals, oats, regular and quick, cooked with water, without salt", 234), ("Bananas, raw", 60), ("Honey", 10), ("Nuts, walnuts, english", 8)], [("1 bowl", 312)], "avena con platano")
R("Yogur con granola y fruta", "Platillos mexicanos", [("Yogurt, Greek, plain, nonfat", 150), ("Cereals ready-to-eat, granola, homemade", 30), ("Strawberries, raw", 60), ("Honey", 7)], [("1 bowl", 247)], "parfait")
R("Sándwich de pollo a la plancha", "Comida rápida", [("Bread, whole-wheat", 64), ("Chicken, breast, meat only, cooked, roasted", 90), (LETT, 15), (TOMATO, 20), ("Salad dressing, mayonnaise", 8)], [("1 sándwich", 197)], "sandwich de pechuga")
R("Bowl de pollo con arroz", "Comida rápida", [("Rice, white, long-grain, cooked without salt", 150), ("Chicken, breast, meat only, cooked, roasted", 120), ("Broccoli, cooked, boiled, drained, without salt", 80), (OIL, 5)], [("1 bowl", 355)], "pollo con arroz y brocoli meal prep")
REMAP.update({
 "Peppers, chipotle, canned, in adobo sauce": "Peppers, jalapeno, canned, solids and liquids",
 "Cake, pound, commercially prepared, butter (includes fresh and frozen)": "Cake, pound, Bimbo Bakeries USA, Panque Casero, home baked style",
 "Cake, yellow, commercially prepared, with chocolate frosting": "Cake, yellow, with vanilla frosting",
 "Pie, apple, commercially prepared, enriched flour": "Pie, apple, enriched flour",
 "Brownies, commercially prepared": "Cookies, brownies",
 "Cookies, oatmeal, commercially prepared, regular": "Cookies, oatmeal",
})
_replace("Cacahuates japoneses", parts=[("Peanuts, all types, dry-roasted, with salt", 60), ("Wheat flour, white, all-purpose", 28), ("Soy sauce made from soy and wheat (shoyu)", 4), ("Oil, corn, peanut, and olive", 8)])
