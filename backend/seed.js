/**
 * seed.js - One-time database seeder.
 * Creates the 3 demo accounts (patient, doctor, admin) from the frontend's SEED_USERS.
 * Run once: node seed.js
 * Safe to re-run — skips accounts that already exist.
 */
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

const SEED_USERS = [
  {
    id: 'p_demo',
    role: 'patient',
    name: 'Ramesh Kumar',
    phone: '9876543210',
    abha: '91-1234-5678-9012',
    password: 'patient123',
    dob: '1978-04-12',
    gender: 'male',
    bloodGroup: 'B+',
    address: 'Phagwara, Punjab',
    emergencyPhone: '9876500000',
  },
  {
    id: 'd_demo',
    role: 'doctor',
    name: 'Dr. Anjali Sharma',
    email: 'doctor@aiia.gov.in',
    password: 'doctor123',
    department: 'Kayachikitsa (Ayurveda)',
    registrationNo: 'DEMO-48213',
    active: true,
  },
  {
    id: 'a_demo',
    role: 'admin',
    name: 'Hospital Administrator',
    email: 'admin@aiia.gov.in',
    password: 'admin123',
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅  Connected to MongoDB');

    for (const u of SEED_USERS) {
      // Check by email or phone to avoid duplicates
      const query = u.email ? { email: u.email } : { phone: u.phone };
      const exists = await User.findOne(query);

      if (exists) {
        console.log(`⏭️   Skipping (already exists): ${u.name} [${u.role}]`);
        continue;
      }

      const data = { ...u };
      delete data.id; // Not stored in MongoDB (uses _id)

      await User.create(data);
      console.log(`✅  Created: ${u.name} [${u.role}]`);
    }

    console.log('\n🎉  Seeding complete!\n');
    console.log('Demo credentials:');
    console.log('  Patient  → phone: 9876543210   | password: patient123');
    console.log('  Doctor   → email: doctor@aiia.gov.in | password: doctor123');
    console.log('  Admin    → email: admin@aiia.gov.in  | password: admin123');
  } catch (err) {
    console.error('❌  Seed error:', err.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

seed();
