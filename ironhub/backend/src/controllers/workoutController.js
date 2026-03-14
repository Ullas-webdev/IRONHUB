const WorkoutPlan = require('../models/WorkoutPlan');
const WorkoutDay = require('../models/WorkoutDay');
const Exercise = require('../models/Exercise');
const ProgressLog = require('../models/ProgressLog');
const Trainer = require('../models/Trainer');

// ── GET /api/workouts/member/:memberId ────────────────────────
exports.getMemberPlans = async (req, res, next) => {
  try {
    const { memberId } = req.params;
    
    // Fetch plans with trainer populated
    const plans = await WorkoutPlan.find({ member: memberId })
      .populate('trainer', 'firstName lastName')
      .sort({ _id: -1 })
      .lean();

    const result = await Promise.all(plans.map(async (plan) => {
      const days = await WorkoutDay.find({ plan: plan._id }).sort({ orderIndex: 1 }).lean();
      
      const daysWithExercises = await Promise.all(days.map(async (day) => {
        const ex = await Exercise.find({ day: day._id }).sort({ orderIndex: 1 }).lean();
        const mappedEx = ex.map(e => ({ ...e, id: e._id, day_id: e.day, rest_seconds: e.restSeconds, order_index: e.orderIndex }));
        return { ...day, id: day._id, plan_id: day.plan, day_of_week: day.dayOfWeek, order_index: day.orderIndex, exercises: mappedEx };
      }));
      
      return { 
        ...plan, 
        id: plan._id, 
        member_id: plan.member, 
        trainer_id: plan.trainer?._id,
        is_active: plan.isActive,
        trainer_name: plan.trainer ? `${plan.trainer.firstName} ${plan.trainer.lastName}` : null,
        days: daysWithExercises,
        created_at: plan._id.getTimestamp()
      };
    }));

    res.json({ success: true, data: result });
  } catch (err) { next(err); }
};

// ── POST /api/workouts ────────────────────────────────────────
exports.createPlan = async (req, res, next) => {
  try {
    const { memberId, name, goal, difficulty, weeks, days } = req.body;

    // Get trainer id from user
    const trainer = await Trainer.findOne({ user: req.user.id }).lean();
    const trainerId = trainer?._id;

    // Deactivate previous active plan
    await WorkoutPlan.updateMany({ member: memberId, isActive: true }, { isActive: false });

    // Create new plan
    const plan = await WorkoutPlan.create({
      trainer: trainerId,
      member: memberId,
      name,
      goal,
      difficulty,
      weeks,
      isActive: true
    });

    // Insert days + exercises
    for (let i = 0; i < days.length; i++) {
      const d = days[i];
      const day = await WorkoutDay.create({
        plan: plan._id,
        dayOfWeek: d.dayOfWeek,
        focus: d.focus,
        orderIndex: i
      });

      if (d.exercises && d.exercises.length) {
        const exerciseDocs = d.exercises.map((e, j) => ({
          day: day._id,
          name: e.name,
          sets: e.sets,
          reps: e.reps,
          restSeconds: e.restSeconds,
          notes: e.notes,
          orderIndex: j
        }));
        await Exercise.insertMany(exerciseDocs);
      }
    }

    const planData = plan.toObject();
    planData.id = planData._id;

    res.status(201).json({ success: true, data: planData });
  } catch (err) { next(err); }
};

// ── DELETE /api/workouts/:id ──────────────────────────────────
exports.deletePlan = async (req, res, next) => {
  try {
    const planId = req.params.id;
    // Cascade delete days and exercises
    const days = await WorkoutDay.find({ plan: planId });
    for (let d of days) {
      await Exercise.deleteMany({ day: d._id });
    }
    await WorkoutDay.deleteMany({ plan: planId });
    await WorkoutPlan.findByIdAndDelete(planId);

    res.json({ success: true, message: 'Plan deleted' });
  } catch (err) { next(err); }
};

// ── GET /api/workouts/progress/:memberId ──────────────────────
exports.getProgress = async (req, res, next) => {
  try {
    const logs = await ProgressLog.find({ member: req.params.memberId })
      .sort({ loggedAt: -1 })
      .limit(30)
      .lean();
    
    const data = logs.map(l => ({
      ...l,
      id: l._id,
      member_id: l.member,
      logged_at: l.loggedAt,
      weight_kg: l.weightKg,
      body_fat_pct: l.bodyFatPct
    }));

    res.json({ success: true, data });
  } catch (err) { next(err); }
};

// ── POST /api/workouts/progress ───────────────────────────────
exports.logProgress = async (req, res, next) => {
  try {
    const { memberId, weightKg, bodyFatPct, notes } = req.body;
    let log = await ProgressLog.create({
      member: memberId,
      weightKg,
      bodyFatPct,
      notes
    });
    
    log = log.toObject();
    log.id = log._id;
    log.logged_at = log.loggedAt;
    log.weight_kg = log.weightKg;
    log.body_fat_pct = log.bodyFatPct;

    res.status(201).json({ success: true, data: log });
  } catch (err) { next(err); }
};
