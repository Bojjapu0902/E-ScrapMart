/**
 * Safe categories-only seed.
 * Run: node seed/seedCategories.js
 *
 * Uses upsert — safe to run on a live DB.
 * Does NOT touch users, listings, sell-requests, or any other collection.
 */

require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose     = require('mongoose');
const Category     = require('../models/Category');
const categoriesData = require(require('path').join(__dirname, '../../clients/src/data/categories.json'));

async function run() {
  await mongoose.connect(process.env.MONGO_URI, { dbName: process.env.DB_NAME || 'ScrapBazar' });
  console.log(`✅ Connected → ${mongoose.connection.name}`);

  let inserted = 0, updated = 0;
  for (const c of categoriesData) {
    const result = await Category.findOneAndUpdate(
      { slug: c.id },
      {
        slug:          c.id,
        label:         c.label,
        group:         c.group         || '',
        icon:          c.icon          || '',
        description:   c.description   || '',
        color:         c.color         || '',
        borderColor:   c.borderColor   || '',
        count:         c.count         || 0,
        priceRange:    c.priceRange     || '',
        subcategories: c.subcategories || [],
        isActive:      true,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    if (result.__v === undefined || result.createdAt?.getTime() === result.updatedAt?.getTime()) {
      inserted++;
    } else {
      updated++;
    }
  }

  console.log(`✔  ${categoriesData.length} categories processed (inserted/updated)`);
  console.log('🎉 Categories seed complete — no other data was changed.');
  await mongoose.disconnect();
  process.exit(0);
}

run().catch(err => {
  console.error('❌ Seed failed:', err.message);
  mongoose.disconnect();
  process.exit(1);
});
