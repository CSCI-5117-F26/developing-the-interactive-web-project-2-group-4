// Run in mongosh after selecting the app database.
// load("app/scripts/allow-blank-nutrition.js")

const collectionName = 'recipevariations';
const [collection] = await db.getCollectionInfos({ name: collectionName });
const validator = collection?.options?.validator;
const nutrition = validator?.$jsonSchema?.properties?.nutritionalValue;

if (!nutrition?.properties) {
	throw new Error('Could not find the existing recipe variation nutrition validator.');
}

const fields = ['calories', 'protein', 'carbs', 'fat'];
for (const field of fields) {
	const property = nutrition.properties[field];
	if (!Array.isArray(property?.bsonType)) {
		throw new Error(`Unexpected validator for the ${field} field.`);
	}
}

const needsUpdate = fields.some((field) => !nutrition.properties[field].bsonType.includes('null'));
if (needsUpdate) {
	for (const field of fields) {
		const property = nutrition.properties[field];
		property.bsonType = [...new Set([...property.bsonType, 'null'])];
	}
	const result = await db.runCommand({ collMod: collectionName, validator });
	if (result.ok !== 1) throw new Error('Could not update the recipe variation validator.');
}

print('Recipe nutrition fields accept blank values.');
