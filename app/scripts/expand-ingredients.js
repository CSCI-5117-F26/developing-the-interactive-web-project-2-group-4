// Run in mongosh from the project root after selecting MONGODB_DB.
// load("app/scripts/expand-ingredients.js")
// Each group uses practical recipe units, not conversion factors.
const ingredientGroups = [
	// Whole produce and countable aromatics.
	[['pcs', 'g', 'kg'], `
		artichokes|asparagus spears|avocados|baby potatoes|beets|bell peppers|broccoli heads|
		Brussels sprouts|butternut squash|cabbage|cauliflower|celery stalks|chayote|
		cherry tomatoes|cucumbers|daikon|delicata squash|eggplant|endive|fennel bulbs|
		fingerling potatoes|green bell peppers|green tomatoes|hearts of palm|jicama|kabocha squash|
		kohlrabi|leeks|lemons|limes|lotus root|napa cabbage|okra|parsnips|poblano peppers|
		potatoes|pumpkin|radishes|red bell peppers|red onions|rutabaga|shallots|spaghetti squash|
		sweet potatoes|tomatillos|turnips|white onions|yellow onions|yellow squash|zucchini|
		plantains|green bananas|taro root|cassava|purple sweet potatoes|bitter melon|
		ridge gourd|bottle gourd|drumstick pods|ivy gourd|banana blossom|water chestnuts|baby corn|
		Anjou pears|apples|apricots|Asian pears|bananas|blood oranges|cantaloupe|cherimoya|
		clementines|dragon fruit|figs|grapefruit|guava|honeydew|jackfruit|kiwi|kumquats|
		mangoes|nectarines|oranges|papaya|passion fruit|peaches|pears|persimmons|pineapple|
		plums|pomegranates|quince|star fruit|tangerines|watermelon
	`],
	[['pcs', 'g'], `
		garlic cloves|black garlic cloves|jalapeños|serrano peppers|habanero peppers|Scotch bonnet peppers|
		Thai chilies|green chilies|red chilies|dried ancho chilies|dried guajillo chilies|dried pasilla chilies|
		chiles de árbol|dried chipotle peppers|chipotle peppers in adobo|pandan leaves|
		lemongrass stalks|makrut lime leaves|curry leaves|bay leaves|quail eggs|duck eggs|
		fresh galangal|fresh turmeric|fresh horseradish|fresh wasabi|preserved lemons|
		Castelvetrano olives|Kalamata olives|green olives|black olives
	`],
	// Leafy, chopped and small produce.
	[['cup', 'g'], `
		arugula|baby spinach|bok choy|broccoli florets|broccoli rabe|Brussels sprout leaves|
		butter lettuce|collard greens|dandelion greens|escarole|frisée|green beans|kale|lacinato kale|
		iceberg lettuce|mustard greens|pea shoots|radicchio|red cabbage|romaine|snap peas|snow peas|
		Swiss chard|tatsoi|watercress|frozen green peas|frozen spinach|frozen corn|sweet corn kernels|
		edamame|bean sprouts|mung bean sprouts|bamboo shoots|enoki mushrooms|cremini mushrooms|
		king oyster mushrooms|maitake mushrooms|oyster mushrooms|porcini mushrooms|portobello mushrooms|
		shiitake mushrooms|chanterelles|morel mushrooms|button mushrooms|dried shiitake mushrooms|
		dried porcini mushrooms|sauerkraut|kimchi|giardiniera|pickled jalapeños|roasted red peppers|
		sun-dried tomatoes|crushed tomatoes|diced tomatoes|canned tomatoes|peeled plum tomatoes|
		fresh blueberries|blueberries|blackberries|boysenberries|cherries|cranberries|gooseberries|grapes|
		lingonberries|mulberries|raspberries|red currants|black currants|strawberries|frozen berries|
		pomegranate seeds|shredded coconut|dried apricots|dried cranberries|dried cherries|dried mango|
		dried mulberries|golden raisins|goji berries|banana chips|candied ginger|candied orange peel
	`],
	// Fresh herbs and concentrated relishes.
	[['cup', 'tbsp', 'g'], `
		basil|Thai basil|holy basil|chives|dill|flat-leaf parsley|mint|spearmint|fresh oregano|
		fresh rosemary|fresh sage|fresh tarragon|fresh thyme|marjoram leaves|sorrel|culantro|
		epazote|shiso|fresh fenugreek leaves|chervil|fennel fronds|lovage|lemon balm|
		capers|caper berries|capers in brine|pickle relish|mango chutney|onion chutney|
		cranberry sauce|green tomato chutney|apple butter|harissa paste|Calabrian chili paste|
		green curry paste|red curry paste|yellow curry paste|massaman curry paste|panang curry paste
	`],
	// Spices are measured by spoon or weight. Whole spices are listed separately below.
	[['pinch', 'tsp', 'tbsp', 'g'], `
		achiote powder|adobo seasoning|ajwain|allspice|amchur|ancho chili powder|anise seed|
		asafoetida|Aleppo pepper|berbere|black cardamom powder|black mustard seeds|black salt|
		caraway seeds|chili flakes|chili powder|chipotle powder|Chinese five-spice|citric acid|
		coriander seeds|crushed red pepper|curry powder|dill seed|dried basil|dried chives|dried dill|
		dried fenugreek leaves|dried mint|dried oregano|dried rosemary|dried sage|dried tarragon|dried thyme|
		fennel seeds|fenugreek seeds|file powder|flaky sea salt|flaxseed meal|garlic powder|garlic salt|
		gochugaru|ground allspice|ground cardamom|ground cinnamon|ground cloves|ground coriander|
		ground cumin|ground fennel|ground ginger|ground mace|ground mustard|ground nutmeg|
		ground turmeric|herbes de Provence|hing|Italian seasoning|Jamaican jerk seasoning|
		Kashmiri chili powder|kosher salt|lemon pepper|MSG|mustard powder|nigella seeds|
		nutritional yeast|Old Bay seasoning|onion powder|panch phoron|
		pickling spice|pink peppercorns|poppy seeds|poultry seasoning|pumpkin pie spice|ras el hanout|
		red pepper flakes|saffron|sea salt|seasoned salt|celery salt|celery seed|chicken bouillon powder|beef bouillon powder|vegetable bouillon powder|shichimi togarashi|
		Sichuan peppercorns|smoked paprika|sweet paprika|sumac|taco seasoning|tajín|tandoori masala|
		Thai chili flakes|togarashi|Trinidad curry powder|vanilla powder|white pepper|za'atar
	`],
	[['pcs', 'g'], `
		black cardamom pods|green cardamom pods|star anise|cinnamon sticks|whole cloves|
		whole nutmeg|vanilla beans|dried bay leaves|dried juniper berries
	`],
	// Grains, noodles, baking staples, pulses and nuts.
	[['cup', 'g', 'kg'], `
		arborio rice|black rice|brown basmati rice|brown rice|carnaroli rice|glutinous rice|jasmine rice|
		long-grain white rice|short-grain rice|sushi rice|wild rice|white rice|parboiled rice|
		amaranth|barley|pearl barley|buckwheat groats|bulgur|couscous|pearl couscous|farro|
		fonio|freekeh|millet|quinoa|red quinoa|sorghum|teff|wheat berries|polenta|grits|
		rolled oats|steel-cut oats|quick oats|oat bran|wheat bran|wheat germ|
		bread flour|cake flour|buckwheat flour|cassava flour|chickpea flour|besan|coconut flour|
		corn flour|cornmeal|glutinous rice flour|masa harina|oat flour|potato flour|rice flour|
		rye flour|self-rising flour|semolina|sorghum flour|spelt flour|tapioca flour|teff flour|
		black-eyed peas|black lentils|brown lentils|green lentils|French green lentils|
		cannellini beans|butter beans|cranberry beans|fava beans|Great Northern beans|
		kidney beans|lima beans|mung beans|navy beans|pigeon peas|pinto beans|red beans|
		soybeans|split peas|yellow split peas|chana dal|moong dal|toor dal|urad dal|masoor dal
	`],
	[['g', 'kg'], `
		angel hair pasta|bucatini|cavatappi|ditalini|elbow macaroni|farfalle|fettuccine|fusilli|
		gnocchi|lasagna sheets|linguine|orzo|pappardelle|penne|rigatoni|rotini|spaghetti|
		tagliatelle|tortellini|ziti|egg noodles|glass noodles|lo mein noodles|ramen noodles|
		rice noodles|rice vermicelli|soba noodles|udon noodles|vermicelli|shirataki noodles|
		dry pasta|sweet potato noodles|wide rice noodles|wonton noodles|somen noodles
	`],
	[['cup', 'tbsp', 'g'], `
		almonds|blanched almonds|sliced almonds|cashews|hazelnuts|macadamia nuts|pecans|pine nuts|
		pistachios|walnuts|Brazil nuts|chestnuts|peanuts|roasted peanuts|pumpkin seeds|sesame seeds|
		black sesame seeds|sunflower seeds|chia seeds|flaxseeds|hemp hearts|tiger nuts|
		granola|panko|graham cracker crumbs|potato flakes|fried onions|croutons|
		white chocolate chips|dark chocolate chips|milk chocolate chips|semisweet chocolate chips|
		cacao nibs|cacao powder|desiccated coconut|coconut flakes|unsweetened cocoa powder
	`],
	[['cup', 'tbsp', 'tsp', 'g'], `
		caster sugar|granulated sugar|powdered sugar|confectioners' sugar|dark brown sugar|
		light brown sugar|coconut sugar|demerara sugar|muscovado sugar|turbinado sugar|date sugar|
		jaggery|panela|erythritol|monk fruit sweetener|xylitol|gelatin powder|agar powder|
		arrowroot powder|potato starch|tapioca starch|instant yeast|active dry yeast|psyllium husk|
		xanthan gum|cream of tartar|malted milk powder|powdered milk|instant coffee|espresso powder|
		matcha powder|carob powder|custard powder|sourdough starter|vital wheat gluten
	`],
	// Cooking fats, liquids and pourable pantry ingredients.
	[['cup', 'tbsp', 'tsp', 'ml', 'l'], `
		avocado oil|canola oil|corn oil|grapeseed oil|mustard oil|peanut oil|safflower oil|
		sunflower oil|vegetable oil|extra-virgin olive oil|light olive oil|toasted sesame oil|
		garlic oil|walnut oil|apple cider vinegar|balsamic vinegar|black vinegar|champagne vinegar|
		distilled white vinegar|malt vinegar|red wine vinegar|sherry vinegar|white wine vinegar|
		low-sodium soy sauce|light soy sauce|dark soy sauce|fish sauce|coconut aminos|
		Worcestershire sauce|Maggi seasoning|mirin|sake|Shaoxing wine|cooking sherry|
		agave nectar|corn syrup|date syrup|golden syrup|molasses|rice malt syrup|simple syrup|
		balsamic glaze|grenadine|pomegranate molasses|grape molasses
	`],
	[['cup', 'tbsp', 'ml', 'l'], `
		almond milk|cashew milk|oat milk|soy milk|rice milk|hemp milk|evaporated milk|
		whole milk|skim milk|lactose-free milk|half-and-half|light cream|whipping cream|
		coconut cream|light coconut milk|beef stock|bone broth|chicken broth|fish stock|
		mushroom stock|seafood stock|vegetable broth|dashi|clam juice|tomato juice|orange juice|
		pineapple juice|apple juice|grapefruit juice|coconut water|sparkling water|
		club soda|pickle brine|tonic water|white wine|dry vermouth|beer|dark beer|coffee|brewed tea
	`],
	[['tsp', 'tbsp', 'ml'], `
		almond extract|lemon extract|orange extract|peppermint extract|rum extract|
		rose water|orange blossom water|liquid smoke|vanilla bean paste|hot sauce|
		Tabasco sauce|sriracha|chili oil|truffle oil|coconut extract
	`],
	[['cup', 'tbsp', 'tsp', 'g'], `
		almond butter|cashew butter|sunflower seed butter|tahini|sesame paste|miso paste|
		red miso|white miso|gochujang|doenjang|doubanjiang|fermented black bean paste|tamarind paste|
		anchovy paste|shrimp paste|basil pesto|sun-dried tomato pesto|hummus|mayonnaise|vegan mayonnaise|
		ketchup|Dijon mustard|whole-grain mustard|yellow mustard|English mustard|prepared horseradish|
		burger sauce|barbecue sauce|buffalo sauce|hoisin sauce|oyster sauce|sweet chili sauce|
		teriyaki sauce|plum sauce|sweet and sour sauce|chili crisp|sambal oelek|chermoula|
		yuzu kosho|wasabi paste|truffle paste|olive tapenade|white bean dip|baba ganoush|
		applesauce|pumpkin purée|tomato purée|passata|sweetened condensed milk
	`],
	// Dairy, plant proteins, meats, poultry and seafood.
	[['cup', 'tbsp', 'g'], `
		cottage cheese|cream cheese|crème fraîche|labneh|mascarpone|ricotta|quark|
		dairy-free yogurt|coconut yogurt|vegan sour cream|vegan butter|margarine|
		lard|shortening|beef tallow|duck fat|bacon fat|cultured butter|unsalted butter|salted butter|
		shredded mozzarella|grated Parmesan|crumbled feta|queso fresco|cotija|blue cheese
	`],
	[['g', 'kg'], `
		Asiago|Burrata|Camembert|Colby cheese|Edam|Fontina|Gorgonzola|Gouda|Gruyère|Manchego|
		Monterey Jack|Pecorino Romano|Provolone|Roquefort|Swiss cheese|brie|feta cheese|
		goat cheese|halloumi|mozzarella|paneer|Parmesan|pepper jack|ricotta salata|
		soft tofu|silken tofu|firm tofu|smoked tofu|tofu|tempeh|seitan|soy curls|
		textured vegetable protein|plant-based ground beef|vegan chicken strips|
		beef brisket|beef chuck|beef flank steak|beef short ribs|beef sirloin|beef tenderloin|
		ground beef|ground chicken|ground lamb|ground pork|ground turkey|
		chicken thighs|chicken tenders|chicken wings|chicken drumsticks|chicken liver|
		whole chicken|turkey breast|duck breast|duck legs|duck confit|quail|
		pork belly|pork chops|pork loin|pork shoulder|pork tenderloin|pork ribs|
		lamb chops|lamb shoulder|lamb shanks|leg of lamb|veal cutlets|venison|
		bacon|Canadian bacon|chorizo|Italian sausage|andouille sausage|breakfast sausage|
		pancetta|prosciutto|guanciale|ham|pepperoni|salami|smoked turkey|smoked sausage|
		anchovies|Arctic char|catfish|cod|crab meat|flounder|haddock|halibut|herring|
		mackerel|mahi mahi|monkfish|octopus|pollock|salmon|sardines|sea bass|shrimp|
		snapper|sole|squid|swordfish|tilapia|trout|tuna|yellowtail|smoked salmon|
		canned salmon|canned sardines|canned tuna|canned crab|salt cod
	`],
	[['pcs', 'g'], `
		clams|cockles|lobster tails|mussels|oysters|scallops|prawns|fish balls|
		corn tortillas|flour tortillas|pita bread|naan|roti|chapati|paratha|lavash|
		sandwich bread|sourdough bread|rye bread|brioche|ciabatta|baguette|English muffins|
		bagels|hamburger buns|hot dog buns|puff pastry|phyllo dough|pie crust|pizza dough|
		rice paper wrappers|spring roll wrappers|wonton wrappers|dumpling wrappers|
		nori sheets|kombu|wakame|dulse|fortune cookies|graham crackers|saltine crackers
	`],
	[['cup', 'g'], `
		canned black beans|canned chickpeas|canned kidney beans|canned lentils|canned white beans|
		canned corn|canned pumpkin|canned artichokes|canned pineapple|canned peaches|canned jackfruit|
		green olives stuffed with pimento|dill pickles|bread-and-butter pickles|pickled red onions|
		jarred roasted peppers|pickled ginger|takuan|pickled okra|pickled mustard greens|
		furikake|bonito flakes|dried seaweed|dried shrimp|fried shallots|kelp flakes|
		marshmallows|mini marshmallows|dark chocolate|milk chocolate|white chocolate|
		semisweet chocolate|unsweetened chocolate|candy sprinkles|marzipan|dulce de leche
	`]
];

const allowedUnits = new Set(['cup', 'tbsp', 'tsp', 'g', 'kg', 'ml', 'l', 'pcs', 'pinch']);
const ingredients = new Map();
for (const [measurements, names] of ingredientGroups) {
	if (measurements.some((unit) => !allowedUnits.has(unit))) throw new Error('Unsupported unit');
	for (const entry of names.split('|')) {
		const name = entry.trim();
		const key = name.toLowerCase();
		if (!name || ingredients.has(key)) throw new Error(`Invalid or duplicate seed name: ${name}`);
		ingredients.set(key, { name, measurements });
	}
}

const collection = db.getCollection('ingredients');
const existing = await collection.find({}, { projection: { name: 1 } }).toArray();
const existingNames = new Set(existing.map(({ name }) => name.trim().toLowerCase()));
const missing = [...ingredients].filter(([key]) => !existingNames.has(key)).map(([, entry]) => entry);
const result = missing.length
	? await collection.bulkWrite(missing.map(({ name, measurements }) => {
		const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
		return {
			updateOne: {
				filter: { name: new RegExp(`^${escaped}$`, 'i') },
				update: { $setOnInsert: { name, measurements } },
				upsert: true
			}
		};
	}))
	: null;

printjson({
	candidates: ingredients.size,
	inserted: result?.upsertedCount ?? 0,
	total: await collection.countDocuments()
});
