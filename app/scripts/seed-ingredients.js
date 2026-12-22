// Run in mongosh after selecting the database configured by MONGODB_DB.
// load("app/scripts/seed-ingredients.js")
const pantry = [
	['all-purpose flour', ['cup', 'tbsp', 'g', 'kg']],
	['almond flour', ['cup', 'tbsp', 'g']],
	['baking powder', ['tsp', 'tbsp', 'g']],
	['baking soda', ['tsp', 'g']],
	['basmati rice', ['cup', 'g', 'kg']],
	['black beans', ['cup', 'g']],
	['black pepper', ['pinch', 'tsp', 'g']],
	['bread crumbs', ['cup', 'tbsp', 'g']],
	['brown sugar', ['cup', 'tbsp', 'tsp', 'g']],
	['butter', ['tbsp', 'tsp', 'cup', 'g']],
	['buttermilk', ['cup', 'tbsp', 'ml']],
	['carrots', ['pcs', 'cup', 'g', 'kg']],
	['cayenne pepper', ['pinch', 'tsp', 'g']],
	['cheddar cheese', ['cup', 'g']],
	['chicken breast', ['pcs', 'g', 'kg']],
	['chicken stock', ['cup', 'tbsp', 'ml', 'l']],
	['chickpeas', ['cup', 'g']],
	['cilantro', ['cup', 'tbsp', 'g']],
	['cinnamon', ['pinch', 'tsp', 'tbsp', 'g']],
	['coconut milk', ['cup', 'tbsp', 'ml', 'l']],
	['coconut oil', ['cup', 'tbsp', 'tsp', 'ml']],
	['cocoa powder', ['cup', 'tbsp', 'tsp', 'g']],
	['coriander powder', ['tsp', 'tbsp', 'g']],
	['cornstarch', ['cup', 'tbsp', 'tsp', 'g']],
	['cumin powder', ['tsp', 'tbsp', 'g']],
	['eggs', ['pcs']],
	['extra-firm tofu', ['g', 'kg', 'cup']],
	['fresh ginger', ['tsp', 'tbsp', 'g']],
	['garam masala', ['pinch', 'tsp', 'tbsp', 'g']],
	['garlic', ['pcs', 'tsp', 'tbsp', 'g']],
	['ghee', ['cup', 'tbsp', 'tsp', 'g']],
	['Greek yogurt', ['cup', 'tbsp', 'g']],
	['green onions', ['pcs', 'cup', 'tbsp', 'g']],
	['heavy cream', ['cup', 'tbsp', 'ml', 'l']],
	['honey', ['cup', 'tbsp', 'tsp', 'g']],
	['lemon juice', ['cup', 'tbsp', 'tsp', 'ml']],
	['lime juice', ['cup', 'tbsp', 'tsp', 'ml']],
	['maple syrup', ['cup', 'tbsp', 'tsp', 'ml']],
	['milk', ['cup', 'tbsp', 'ml', 'l']],
	['mushrooms', ['pcs', 'cup', 'g', 'kg']],
	['neutral oil', ['cup', 'tbsp', 'tsp', 'ml']],
	['oats', ['cup', 'tbsp', 'g']],
	['olive oil', ['cup', 'tbsp', 'tsp', 'ml', 'l']],
	['onion', ['pcs', 'cup', 'g', 'kg']],
	['paprika', ['pinch', 'tsp', 'tbsp', 'g']],
	['parsley', ['cup', 'tbsp', 'tsp', 'g']],
	['peanut butter', ['cup', 'tbsp', 'tsp', 'g']],
	['plain yogurt', ['cup', 'tbsp', 'g']],
	['potatoes', ['pcs', 'cup', 'g', 'kg']],
	['red lentils', ['cup', 'g', 'kg']],
	['rice vinegar', ['cup', 'tbsp', 'tsp', 'ml']],
	['salt', ['pinch', 'tsp', 'tbsp', 'g']],
	['sesame oil', ['tbsp', 'tsp', 'ml']],
	['shallots', ['pcs', 'cup', 'g']],
	['sour cream', ['cup', 'tbsp', 'g']],
	['soy sauce', ['cup', 'tbsp', 'tsp', 'ml']],
	['spinach', ['cup', 'g', 'kg']],
	['sugar', ['cup', 'tbsp', 'tsp', 'g', 'kg']],
	['tamari', ['cup', 'tbsp', 'tsp', 'ml']],
	['tomato paste', ['cup', 'tbsp', 'tsp', 'g']],
	['tomatoes', ['pcs', 'cup', 'g', 'kg']],
	['vanilla extract', ['tsp', 'tbsp', 'ml']],
	['vegetable stock', ['cup', 'tbsp', 'ml', 'l']],
	['water', ['cup', 'tbsp', 'tsp', 'ml', 'l']],
	['white vinegar', ['cup', 'tbsp', 'tsp', 'ml']],
	['whole wheat flour', ['cup', 'tbsp', 'g', 'kg']]
];

const ingredientCollection = db.getCollection('ingredients');
const writes = pantry.map(([name, measurements]) => {
	const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
	return {
		updateOne: {
			filter: { name: new RegExp(`^${escaped}$`, 'i') },
			update: {
				$setOnInsert: { name },
				$addToSet: { measurements: { $each: measurements } }
			},
			upsert: true
		}
	};
});

const result = await ingredientCollection.bulkWrite(writes);
printjson({
	inserted: result.upsertedCount,
	updated: result.modifiedCount,
	total: await ingredientCollection.countDocuments()
});
