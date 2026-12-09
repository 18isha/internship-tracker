// Creates a demo user with sample applications: npm run seed
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Application = require('./models/Application');

const DEMO = { name: 'Demo Student', email: 'demo@tracker.dev', password: 'Demo@1234' };

(async () => {
  try {
    await connectDB(process.env.MONGO_URI);
    await User.deleteOne({ email: DEMO.email });
    const user = await User.create(DEMO);
    await Application.deleteMany({ user: user._id });
    const day = (n) => new Date(Date.now() + n * 86400000);
    await Application.insertMany([
      { user: user._id, company: 'Frigga Cloud', role: 'Software Developer Intern', status: 'OA', location: 'Bengaluru', workMode: 'On-site', stipend: 45000, appliedOn: day(-2), deadline: day(1), notes: 'MERN assessment, 72 hours.' },
      { user: user._id, company: 'IBM Research', role: 'Research Intern', status: 'Wishlist', location: 'Bengaluru', workMode: 'Hybrid', deadline: day(8), notes: 'AI for software engineering track.' },
      { user: user._id, company: 'Acme Labs', role: 'Frontend Intern', status: 'Interview', location: 'Hyderabad', workMode: 'Remote', stipend: 25000, appliedOn: day(-10) },
      { user: user._id, company: 'Nova Systems', role: 'Backend Intern', status: 'Rejected', location: 'Chennai', workMode: 'On-site', stipend: 20000, appliedOn: day(-20) },
      { user: user._id, company: 'Bright Apps', role: 'Full Stack Intern', status: 'Offer', location: 'Pune', workMode: 'Hybrid', stipend: 30000, appliedOn: day(-25) },
    ]);
    console.log(`Seeded. Log in with ${DEMO.email} / ${DEMO.password}`);
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();
