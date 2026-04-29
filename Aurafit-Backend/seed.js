// ============================================================
// utils/seed.js — Seed DB with products & admin user
// Run: node utils/seed.js
// ============================================================

require('dotenv').config();
const mongoose = require('mongoose');
const Product  = require('../models/Product');
const User     = require('../models/User');

const products = [
  // ---- EQUIPMENT ----
  { name:'Adjustable Dumbbell Set',  description:'5–52kg adjustable, replaces 15 dumbbells. Space-saving for your home gym.', price:4999, originalPrice:6999, category:'equipment', tag:'Home Workout',   badge:'BESTSELLER',    image:'🏋️', rating:4.8, reviews:342, relevantFor:['home','bodybuilding'] },
  { name:'Pull-up & Dip Station',    description:'Heavy duty steel, 200kg capacity. Wide grip, neutral grip, and dip handles.', price:8499, originalPrice:11000,category:'equipment', tag:'Calisthenics',  badge:'ELITE',         image:'🔩', rating:4.9, reviews:218, relevantFor:['home','calisthenics'] },
  { name:'Resistance Band Set (5 Levels)', description:'Loop bands from 5–150lbs. Perfect for warm-ups, pulls, and mobility.', price:999, originalPrice:1599, category:'equipment', tag:'Park & Home',    badge:'HOT DEAL',      image:'🎽', rating:4.7, reviews:512, relevantFor:['park','home','powerlifting'] },
  { name:'Olympic Barbell 20kg',     description:'Competition-grade steel, 220k PSI tensile strength, smooth spinning sleeves.', price:12999,originalPrice:16000,category:'equipment',tag:'Powerlifting',  badge:'ELITE',         image:'🏋️', rating:4.9, reviews:189, relevantFor:['home','powerlifting'] },
  { name:'Rubber Hex Dumbbells (Pair)', description:'Anti-roll hex design, rubber coated, available 5kg–25kg per pair.',      price:2499, originalPrice:3200, category:'equipment', tag:'Home Workout',   badge:null,            image:'💪', rating:4.6, reviews:276, relevantFor:['home','bodybuilding'] },
  { name:'Workout Mat (10mm)',        description:'Non-slip, sweat-proof, with carrying strap. 183 x 61cm.',                   price:1299, originalPrice:1800, category:'equipment', tag:'All Workouts',   badge:null,            image:'🧘', rating:4.5, reviews:634, relevantFor:['home','park'] },

  // ---- ACCESSORIES ----
  { name:'Lifting Wrist Wraps',       description:'18-inch heavy-duty cotton wraps. IPF approved. Thumb loop design.',        price:699,  originalPrice:999,  category:'accessories',tag:'Wrist Support',  badge:'BESTSELLER',    image:'🤝', rating:4.7, reviews:891, relevantFor:['powerlifting','bodybuilding'] },
  { name:'Weightlifting Belt (Leather)',description:'4-inch single prong, real leather. Provides maximum lumbar support.',     price:2299, originalPrice:3500, category:'accessories',tag:'Core Support',   badge:'ELITE',         image:'🔱', rating:4.8, reviews:412, relevantFor:['powerlifting'] },
  { name:'Gym Gloves (Anti-Slip)',     description:'Full-palm padding, ventilated back, velcro wrist support. M/L/XL.',        price:599,  originalPrice:899,  category:'accessories',tag:'Hand Protection',badge:null,            image:'🧤', rating:4.5, reviews:723, relevantFor:['gym','bodybuilding'] },
  { name:'Gym Compression Suit Set',  description:'4-way stretch, moisture-wicking fabric. Shorts + shirt combo. 6 colors.',  price:1899, originalPrice:2799, category:'accessories',tag:'Activewear',     badge:'NEW',           image:'👕', rating:4.6, reviews:334, relevantFor:['gym','park','home'] },
  { name:'Knee Sleeves (7mm Neoprene)',description:'7mm neoprene, competition-legal. Provides warmth and knee stability.',    price:1499, originalPrice:2000, category:'accessories',tag:'Knee Support',   badge:'ELITE',         image:'🦵', rating:4.8, reviews:567, relevantFor:['powerlifting'] },
  { name:'Shaker Bottle (700ml)',      description:'BPA-free, leak-proof, stainless steel ball. Measurement markings inside.',price:399,  originalPrice:599,  category:'accessories',tag:'Hydration',      badge:'BESTSELLER',    image:'🧃', rating:4.4, reviews:1203,relevantFor:['gym','home','park'] },

  // ---- SUPPLEMENTS ----
  { name:'ISO-AURA Whey Isolate 2kg', description:'25g protein per scoop, zero sugar. Chocolate, Vanilla, Strawberry flavors.',price:3499,originalPrice:4800,category:'supplements',tag:'NON-VEG', badge:'ELITE',        image:'🥛', rating:4.9, reviews:2341, dietMode:['nonveg','hybrid'], proteinPer:25, caloriesPer:110 },
  { name:'Plant Protein Blend 1kg',   description:'Pea + rice blend, complete amino acid profile. Natural Chocolate flavor.',  price:2799,originalPrice:3500,category:'supplements',tag:'VEG',     badge:'VEG PICK',    image:'🌱', rating:4.7, reviews:876,  dietMode:['veg','hybrid'],    proteinPer:22, caloriesPer:120 },
  { name:'Creatine Monohydrate 300g', description:'Pure micronized creatine. 5g daily dose. Unflavored, mixes clear.',        price:999, originalPrice:1499,category:'supplements',tag:'VEG',     badge:'KINETIC',     image:'⚡', rating:4.8, reviews:1567, dietMode:['veg','nonveg','hybrid'], proteinPer:0, caloriesPer:0 },
  { name:'FLUX Pre-Drive 300g',       description:'200mg caffeine, 6g citrulline, beta-alanine. No crash formula.',           price:1799,originalPrice:2299,category:'supplements',tag:'VEG',     badge:'HOT DEAL',    image:'🔥', rating:4.6, reviews:934,  dietMode:['veg','nonveg','hybrid'], proteinPer:0, caloriesPer:25 },
  { name:'BCAA + EAA 400g',           description:'2:1:1 ratio BCAAs + all 9 EAAs. Intra-workout recovery. Watermelon flavor.',price:1299,originalPrice:1899,category:'supplements',tag:'VEG',    badge:null,          image:'💊', rating:4.7, reviews:743,  dietMode:['veg','nonveg','hybrid'], proteinPer:7, caloriesPer:30 },
  { name:'Paneer Protein Bites (x6)', description:'High-protein paneer snack bars. 18g protein per bar. Masala & Herb flavor.',price:699,originalPrice:899,  category:'supplements',tag:'VEG SNACK',badge:'VEG PICK', image:'🧀', rating:4.5, reviews:412,  dietMode:['veg','hybrid'],    proteinPer:18, caloriesPer:180 },
];

const adminUser = {
  name:     'AuraFit Admin',
  email:    'admin@aurafit.com',
  password: 'Admin@1234',
  role:     'admin',
};

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing
    await Product.deleteMany({});
    await User.deleteMany({ role: 'admin' });
    console.log('🗑️  Cleared existing products & admin');

    // Insert products
    await Product.insertMany(products);
    console.log(`✅ Seeded ${products.length} products`);

    // Create admin
    await User.create(adminUser);
    console.log('✅ Admin user created: admin@aurafit.com / Admin@1234');

    console.log('\n🚀 Seed complete! Run: npm run dev\n');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err.message);
    process.exit(1);
  }
};

seed();
