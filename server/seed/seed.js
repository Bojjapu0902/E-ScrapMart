/**
 * ScrapBazaar – MongoDB Seed Script
 * Run: node seed/seed.js
 *
 * Seeds: Users → Categories → Cities → Stats → Listings (in order)
 */

require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const path     = require('path');

const User        = require('../models/User');
const Listing     = require('../models/Listing');
const Category    = require('../models/Category');
const Stats       = require('../models/Stats');
const City        = require('../models/City');
const ServiceArea = require('../models/ServiceArea');
const News        = require('../models/News');

/* ── Raw JSON data ──────────────────────────────────────────── */
const DATA = require('path').join(__dirname, '../../clients/src/data');
const usersData      = require(`${DATA}/users.json`);
const listingsData   = require(`${DATA}/listings_11.json`);
const categoriesData = require(`${DATA}/categories.json`);
const statsData      = require(`${DATA}/stats.json`);
const citiesData     = require(`${DATA}/cities.json`);

/* ── Helpers ─────────────────────────────────────────────────── */
const log  = (msg)       => console.log(`  ✔  ${msg}`);
const warn = (msg)       => console.warn(`  ⚠  ${msg}`);
const sep  = ()          => console.log('─'.repeat(50));

async function seed() {
  sep();
  console.log('🌱 ScrapBazaar Seed Script Starting…');
  sep();

  /* ── Connect ── */
  await mongoose.connect(process.env.MONGO_URI, { dbName: process.env.DB_NAME || 'ScrapBazar' });
  console.log(`✅ Connected to MongoDB → db: ${mongoose.connection.name}`);
  sep();

  /* ══════════════════════════════════════════════════
     1. CLEAR EXISTING DATA
  ══════════════════════════════════════════════════ */
  console.log('🗑  Clearing existing collections…');
  await Promise.all([
    User.deleteMany({}),
    Listing.deleteMany({}),
    Category.deleteMany({}),
    Stats.deleteMany({}),
    City.deleteMany({}),
    ServiceArea.deleteMany({}),
    News.deleteMany({}),
  ]);
  log('All collections cleared');
  sep();

  /* ══════════════════════════════════════════════════
     2. SEED CATEGORIES
  ══════════════════════════════════════════════════ */
  console.log('📦 Seeding Categories…');
  const categoryDocs = categoriesData.map(c => ({
    slug:          c.id,
    label:         c.label,
    icon:          c.icon,
    description:   c.description,
    color:         c.color,
    borderColor:   c.borderColor,
    count:         c.count,
    priceRange:    c.priceRange,
    subcategories: c.subcategories,
    isActive:      true,
  }));
  await Category.insertMany(categoryDocs);
  log(`${categoryDocs.length} categories inserted`);
  sep();

  /* ══════════════════════════════════════════════════
     3. SEED CITIES
  ══════════════════════════════════════════════════ */
  console.log('🏙  Seeding Cities & States…');
  const cityDocs = [
    ...citiesData.cities.map(name => ({ name, type: 'city',  isActive: true })),
    ...citiesData.states.map(name => ({ name, type: 'state', isActive: true })),
  ];
  await City.insertMany(cityDocs);
  log(`${cityDocs.length} cities/states inserted`);
  sep();

  /* ══════════════════════════════════════════════════
     4. SEED STATS
  ══════════════════════════════════════════════════ */
  console.log('📊 Seeding Platform Stats…');
  const statsDocs = statsData.map((s, i) => ({ ...s, order: i }));
  await Stats.insertMany(statsDocs);
  log(`${statsDocs.length} stats inserted`);
  sep();

  /* ══════════════════════════════════════════════════
     5. SEED USERS
  ══════════════════════════════════════════════════ */
  console.log('👤 Seeding Users…');
  const userDocs = usersData.map(u => ({
    legacyId:      u.id,                       // "user1" … "user13"
    name:          u.name,
    email:         u.email,
    phone:         u.phone.replace('xxxxx', '00000'), // normalise demo phones
    city:          u.city,
    rating:        u.rating,
    reviews:       u.reviews,
    verified:      u.verified,
    since:         u.since,
    totalListings: u.totalListings,
    soldCount:     u.soldCount,
    avatar:        u.avatar,
    role:          'seller',
    isActive:      true,
    // No password set for seed users — they log in via phone/OTP in the app
  }));
  const insertedUsers = await User.insertMany(userDocs);

  /* Build legacyId → ObjectId map for listing seeding */
  const userMap = {};
  insertedUsers.forEach(u => { userMap[u.legacyId] = u._id; });
  log(`${insertedUsers.length} users inserted`);

  /* Print mapping for reference */
  Object.entries(userMap).forEach(([legacy, id]) =>
    console.log(`     ${legacy} → ${id}`)
  );
  sep();

  /* ══════════════════════════════════════════════════
     6. SEED LISTINGS
  ══════════════════════════════════════════════════ */
  console.log('📋 Seeding Listings…');

  const listingDocs = listingsData.map(l => {
    const sellerId = userMap[l.sellerId];
    if (!sellerId) {
      warn(`No user found for sellerId "${l.sellerId}" in listing #${l.id} — skipping`);
      return null;
    }
    return {
      legacyId:    l.id,
      title:       l.title,
      description: l.description,
      category:    l.category,
      subcategory: l.subcategory || '',
      tags:        l.tags || [],
      price:       l.price,
      unit:        l.unit,
      weight:      l.weight || '',
      minOrder:    l.minOrder || '',
      condition:   l.condition,
      city:        l.city,
      area:        l.area || '',
      images:      l.images || [],
      seller:      sellerId,
      featured:    l.featured  || false,
      verified:    l.verified  || false,
      active:      l.active    !== false,
      sold:        false,
      views:       l.views     || 0,
      savedCount:  l.savedCount || 0,
      postedDate:  new Date(l.postedDate) || new Date(),
    };
  }).filter(Boolean);

  const insertedListings = await Listing.insertMany(listingDocs);
  log(`${insertedListings.length} listings inserted`);
  sep();

  /* ══════════════════════════════════════════════════
     7. SEED SERVICE AREAS
  ══════════════════════════════════════════════════ */
  console.log('📍 Seeding Service Areas…');
  const serviceAreaDocs = [
    { name: 'Kakinada', lat: 16.96, lng: 82.24, radiusKm: 40, district: 'East Godavari', state: 'Andhra Pradesh', isActive: true },
  ];
  await ServiceArea.insertMany(serviceAreaDocs);
  log(`${serviceAreaDocs.length} service area(s) inserted`);
  sep();

  /* ══════════════════════════════════════════════════
     8. SEED NEWS TICKER
  ══════════════════════════════════════════════════ */
  console.log('📰 Seeding News Ticker…');
  const newsDocs = [
    { emoji: '🔴', title: 'Iron scrap prices up 3% this week · ₹25/kg in Hyderabad',             sortOrder: 0, isActive: true },
    { emoji: '📈', title: 'Copper hits ₹450/kg — highest rate in 6 months',                       sortOrder: 1, isActive: true },
    { emoji: '♻️', title: 'Govt announces new e-waste recycling initiative across 50 cities',      sortOrder: 2, isActive: true },
    { emoji: '🟢', title: 'Paper scrap demand surges ahead of festive season · ₹10/kg',            sortOrder: 3, isActive: true },
    { emoji: '⚡', title: 'Aluminium trading at ₹95/kg · Limited collection slots available',      sortOrder: 4, isActive: true },
    { emoji: '🏭', title: 'New scrap centres opening in Bengaluru, Chennai & Pune',                sortOrder: 5, isActive: true },
    { emoji: '📦', title: 'Plastic PET bottles at ₹12/kg · Book your pickup now',                 sortOrder: 6, isActive: true },
  ];
  await News.insertMany(newsDocs);
  log(`${newsDocs.length} news items inserted`);
  sep();

  /* ══════════════════════════════════════════════════
     DONE
  ══════════════════════════════════════════════════ */
  console.log('🎉 Seed completed successfully!');
  console.log(`   Users        : ${insertedUsers.length}`);
  console.log(`   Listings     : ${insertedListings.length}`);
  console.log(`   Categories   : ${categoryDocs.length}`);
  console.log(`   Cities       : ${cityDocs.length}`);
  console.log(`   Stats        : ${statsDocs.length}`);
  console.log(`   Service Areas: ${serviceAreaDocs.length}`);
  console.log(`   News Items   : ${newsDocs.length}`);
  sep();

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch(err => {
  console.error('❌ Seed failed:', err.message);
  mongoose.disconnect();
  process.exit(1);
});
