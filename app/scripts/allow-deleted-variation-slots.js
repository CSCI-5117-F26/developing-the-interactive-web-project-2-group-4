// Run in mongosh after selecting the app database.
// load("app/scripts/allow-deleted-variation-slots.js")

const collectionName = 'recipe';
const [collection] = await db.getCollectionInfos({ name: collectionName });
const validator = collection?.options?.validator;
const items = validator?.$jsonSchema?.properties?.variations?.items;

if (!items) throw new Error('Could not find the existing recipe variation list validator.');

const types = Array.isArray(items.bsonType) ? items.bsonType : [items.bsonType];
if (!types.includes('object')) throw new Error('Unexpected recipe variation list validator.');

if (!types.includes('null')) {
	items.bsonType = [...types, 'null'];
	const result = await db.runCommand({ collMod: collectionName, validator });
	if (result.ok !== 1) throw new Error('Could not update the recipe validator.');
}

print('Recipe variation lists accept empty slots.');
