/**
 * seed.js — Populate IronHub with realistic demo data
 * Run: node seed.js
 */
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt   = require('bcrypt');

const User = require('./src/models/User');
const Trainer = require('./src/models/Trainer');
const Member = require('./src/models/Member');
const MembershipPlan = require('./src/models/MembershipPlan');
const Membership = require('./src/models/Membership');
const Payment = require('./src/models/Payment');
const Attendance = require('./src/models/Attendance');
const WorkoutPlan = require('./src/models/WorkoutPlan');
const WorkoutDay = require('./src/models/WorkoutDay');
const Exercise = require('./src/models/Exercise');
const ProgressLog = require('./src/models/ProgressLog');
const TrainerSchedule = require('./src/models/TrainerSchedule');

async function seed() {
  console.log('🌱 Seeding IronHub database (MongoDB)...\n');

  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/ironhub');
  
  // ── Clear existing database ──────────────────────────────
  await mongoose.connection.dropDatabase();
  console.log('✅ Database dropped cleanly');

  // ── Hash helper ──────────────────────────────────────────
  const hash = (p) => bcrypt.hash(p, 10);

  // ── Create Membership Plans ──────────────────────────────
  const planDocs = await MembershipPlan.insertMany([
    { name: 'Basic', price: 60, durationDays: 30, features: { facilities: true, classes: false } },
    { name: 'Pro', price: 90, durationDays: 30, features: { facilities: true, classes: true } },
    { name: 'Elite', price: 120, durationDays: 30, features: { facilities: true, classes: true, coaching: true } }
  ]);
  const plans = Object.fromEntries(planDocs.map(p => [p.name, p._id]));
  console.log('✅ Plans loaded:', Object.keys(plans).join(', '));

  // ── Create admin ─────────────────────────────────────────
  await User.create({ email: 'admin@ironhub.com', password: await hash('Admin123!'), role: 'admin' });
  console.log('✅ Admin created');

  // ── Create trainers ───────────────────────────────────────
  const trainerData = [
    { email:'sam@ironhub.com',   pass:'Train123!', first:'Sam',   last:'Khan',    specialty:'Strength & HIIT',      rating:4.9 },
    { email:'maya@ironhub.com',  pass:'Train123!', first:'Maya',  last:'Patel',   specialty:'Yoga & Flexibility',    rating:4.7 },
    { email:'raj@ironhub.com',   pass:'Train123!', first:'Raj',   last:'Torres',  specialty:'Cardio & Endurance',    rating:4.8 },
  ];

  const trainerIds = [];
  for (const t of trainerData) {
    const u = await User.create({ email: t.email, password: await hash(t.pass), role: 'trainer' });
    const trainer = await Trainer.create({ user: u._id, firstName: t.first, lastName: t.last, specialty: t.specialty, rating: t.rating });
    trainerIds.push(trainer._id);
  }
  console.log(`✅ ${trainerIds.length} trainers created`);

  // Trainer schedules
  const schedules = [
    [['Monday','09:00','18:00'], ['Wednesday','09:00','18:00'], ['Friday','09:00','18:00']],
    [['Tuesday','10:00','19:00'], ['Thursday','10:00','19:00'], ['Saturday','09:00','14:00']],
    [['Monday','07:00','15:00'], ['Tuesday','07:00','15:00'], ['Thursday','07:00','15:00']],
  ];
  for (let i = 0; i < trainerIds.length; i++) {
    for (const [day, start, end] of schedules[i]) {
      await TrainerSchedule.create({ trainer: trainerIds[i], dayOfWeek: day, startTime: start, endTime: end });
    }
  }

  // ── Create members ────────────────────────────────────────
  const memberData = [
    { email:'alex@example.com',   pass:'Member123!', first:'Alex',    last:'Rivera',  plan:'Elite', trainer:0 },
    { email:'jordan@example.com', pass:'Member123!', first:'Jordan',  last:'Lee',     plan:'Basic', trainer:1 },
    { email:'casey@example.com',  pass:'Member123!', first:'Casey',   last:'Morgan',  plan:'Pro',   trainer:0 },
    { email:'taylor@example.com', pass:'Member123!', first:'Taylor',  last:'Kim',     plan:'Elite', trainer:2 },
    { email:'morgan@example.com', pass:'Member123!', first:'Morgan',  last:'Singh',   plan:'Basic', trainer:1 },
    { email:'jamie@example.com',  pass:'Member123!', first:'Jamie',   last:'Okonkwo', plan:'Pro',   trainer:2 },
    { email:'riley@example.com',  pass:'Member123!', first:'Riley',   last:'Chen',    plan:'Elite', trainer:0 },
    { email:'drew@example.com',   pass:'Member123!', first:'Drew',    last:'Vasquez', plan:'Basic', trainer:1 },
  ];

  memberData[0].email = 'member@ironhub.com';

  const memberIds = [];
  for (const m of memberData) {
    const u = await User.create({ email: m.email, password: await hash(m.pass), role: 'member' });
    const member = await Member.create({ user: u._id, firstName: m.first, lastName: m.last, phone: `+1 555 ${String(Math.floor(Math.random()*9000000)+1000000)}` });
    memberIds.push({ id: member._id, plan: m.plan, trainerIdx: m.trainer });
  }
  console.log(`✅ ${memberIds.length} members created`);

  // ── Create memberships + payments ─────────────────────────
  const now = new Date();
  for (const m of memberIds) {
    const start = new Date(now);
    start.setDate(start.getDate() - Math.floor(Math.random() * 20));
    const end = new Date(start);
    end.setDate(end.getDate() + 30);

    const isExpired = Math.random() < 0.15;
    const status    = isExpired ? 'expired' : 'active';
    if (isExpired) end.setDate(end.getDate() - 35);

    const mb = await Membership.create({
      member: m.id,
      plan: plans[m.plan],
      trainer: trainerIds[m.trainerIdx],
      startDate: start,
      endDate: end,
      status: status
    });

    const planPrices = { Basic: 60, Pro: 90, Elite: 120 };
    const price = planPrices[m.plan];
    const paidStatus = isExpired ? 'overdue' : Math.random() < 0.8 ? 'paid' : 'pending';

    await Payment.create({
      membership: mb._id,
      member: m.id,
      amount: price,
      status: paidStatus,
      dueDate: start,
      paidAt: paidStatus === 'paid' ? new Date(start.getTime() + 86400000 * 2) : null
    });
  }
  console.log('✅ Memberships & payments created');

  // ── Attendance (last 90 days) ─────────────────────────────
  let attCount = 0;
  const attDocs = [];
  for (const m of memberIds) {
    for (let daysAgo = 90; daysAgo >= 0; daysAgo--) {
      if (Math.random() > 0.55) continue;
      const checkIn  = new Date(now);
      checkIn.setDate(checkIn.getDate() - daysAgo);
      checkIn.setHours(6 + Math.floor(Math.random() * 14), Math.floor(Math.random() * 60));
      const checkOut = new Date(checkIn.getTime() + (45 + Math.random() * 75) * 60000);
      
      attDocs.push({ member: m.id, checkIn, checkOut });
      attCount++;
    }
  }
  await Attendance.insertMany(attDocs);
  console.log(`✅ ${attCount} attendance records created`);

  // ── Workout plans ─────────────────────────────────────────
  const planTemplates = [
    {
      name: 'Strength Builder', goal: 'Muscle Gain', difficulty: 'intermediate', weeks: 8,
      days: [
        { day: 'Monday',    focus: 'Chest & Triceps',   exercises: [['Bench Press',4,'8',90],['Incline Fly',3,'12',60],['Tricep Dips',3,'15',60],['Cable Pushdown',3,'15',45]] },
        { day: 'Tuesday',   focus: 'Back & Biceps',     exercises: [['Deadlift',4,'6',120],['Bent-Over Row',3,'10',90],['Pull-ups',3,'8',90],['Bicep Curl',3,'12',60]] },
        { day: 'Thursday',  focus: 'Legs & Shoulders',  exercises: [['Squats',5,'5',120],['Leg Press',3,'10',90],['OHP',4,'8',90],['Lateral Raise',3,'15',45]] },
        { day: 'Saturday',  focus: 'Full Body HIIT',    exercises: [['Burpees',4,'15',30],['KB Swing',4,'20',30],['Box Jump',3,'10',60],['Battle Ropes',3,'30',60]] },
      ]
    },
    {
      name: 'Cardio & Core', goal: 'Fat Loss', difficulty: 'beginner', weeks: 6,
      days: [
        { day: 'Monday',    focus: 'Cardio',  exercises: [['Treadmill',1,'30',0],['Cycling',1,'20',0],['Jump Rope',3,'3',60]] },
        { day: 'Wednesday', focus: 'Core',    exercises: [['Plank',3,'60',30],['Crunches',3,'20',30],['Leg Raises',3,'15',30],['Russian Twist',3,'20',30]] },
        { day: 'Friday',    focus: 'Full Body', exercises: [['Squat',3,'12',60],['Push-up',3,'15',45],['Lunge',3,'12',45],['Mountain Climber',3,'30',30]] },
      ]
    },
  ];

  let wCount = 0;
  for (let i = 0; i < memberIds.length; i++) {
    const template   = planTemplates[i % planTemplates.length];
    const trainerIdx = memberIds[i].trainerIdx;

    const wp = await WorkoutPlan.create({
      trainer: trainerIds[trainerIdx],
      member: memberIds[i].id,
      name: template.name,
      goal: template.goal,
      difficulty: template.difficulty,
      weeks: template.weeks,
      isActive: true
    });

    for (let di = 0; di < template.days.length; di++) {
      const d = template.days[di];
      const wd = await WorkoutDay.create({
        plan: wp._id,
        dayOfWeek: d.day,
        focus: d.focus,
        orderIndex: di
      });

      const exDocs = d.exercises.map((ex, ei) => ({
        day: wd._id,
        name: ex[0],
        sets: parseInt(ex[1]),
        reps: ex[2].toString(),
        restSeconds: parseInt(ex[3]),
        orderIndex: ei
      }));
      await Exercise.insertMany(exDocs);
    }
    wCount++;
  }
  console.log(`✅ ${wCount} workout plans created`);

  // ── Progress logs ─────────────────────────────────────────
  const progDocs = [];
  for (const m of memberIds) {
    let weight = 70 + Math.random() * 30;
    let fat    = 15 + Math.random() * 15;
    for (let weeksAgo = 12; weeksAgo >= 0; weeksAgo--) {
      weight -= Math.random() * 0.4;
      fat    -= Math.random() * 0.3;
      const logDate = new Date(now);
      logDate.setDate(logDate.getDate() - weeksAgo * 7);
      
      progDocs.push({
        member: m.id,
        loggedAt: logDate,
        weightKg: +weight.toFixed(1),
        bodyFatPct: +fat.toFixed(1)
      });
    }
  }
  await ProgressLog.insertMany(progDocs);
  console.log('✅ Progress logs created');

  console.log('\n🎉 Seed complete!\n');
  console.log('Demo logins:');
  console.log('  Admin   → admin@ironhub.com   / Admin123!');
  console.log('  Trainer → sam@ironhub.com     / Train123!');
  console.log('  Member  → member@ironhub.com  / Member123!\n');

  await mongoose.disconnect();
}

seed().catch(err => {
  console.error('❌ Seed failed:', err.message);
  process.exit(1);
});
