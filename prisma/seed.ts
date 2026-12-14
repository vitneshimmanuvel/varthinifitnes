import { PrismaClient, MembershipTier, ExperienceLevel, EventCategory, NutritionCategory, UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding FITROOT PostgreSQL database...");

  // 1. Memberships
  const memberships = [
    {
      tier: MembershipTier.FREE,
      name: "Free",
      tagline: "Start building daily movement habits at zero cost.",
      monthlyPriceInr: 0,
      yearlyPriceInr: 0,
      features: [
        "Basic fitness content & beginner routines",
        "Limited monthly workout challenges",
        "Community updates & open walking clubs",
        "Nutrition awareness articles",
      ],
      isHighlighted: false,
      sortOrder: 1,
    },
    {
      tier: MembershipTier.DIGITAL,
      name: "Digital",
      tagline: "Structured home workouts and measurable progress tracking.",
      monthlyPriceInr: 199,
      yearlyPriceInr: 1990,
      features: [
        "Full library of guided home workouts",
        "Activity tracking & workout streak analytics",
        "Monthly structured fitness challenges",
        "Complete workout history & favourites",
      ],
      isHighlighted: true,
      sortOrder: 2,
    },
    {
      tier: MembershipTier.HYBRID,
      name: "Hybrid",
      tagline: "Complete online training plus offline community & nutrition sessions.",
      monthlyPriceInr: 399,
      yearlyPriceInr: 3990,
      features: [
        "Everything in FITROOT Digital",
        "Priority access to weekend community sessions",
        "Live nutrition education workshops",
        "Personalised progress check-in support",
      ],
      isHighlighted: false,
      sortOrder: 3,
    },
  ];

  const membershipMap: Record<string, string> = {};
  for (const plan of memberships) {
    const record = await prisma.membership.upsert({
      where: { tier: plan.tier },
      update: plan,
      create: plan,
    });
    membershipMap[plan.tier] = record.id;
  }

  // 2. Demo Admin & Member Users
  const adminPasswordHash = await bcrypt.hash("Admin@Fitroot2026", 12);
  const memberPasswordHash = await bcrypt.hash("Member@Fitroot2026", 12);

  const adminUser = await prisma.user.upsert({
    where: { email: "admin@fitroot.in" },
    update: {},
    create: {
      email: "admin@fitroot.in",
      name: "Ananya Deshmukh",
      passwordHash: adminPasswordHash,
      role: UserRole.SUPER_ADMIN,
      emailVerified: true,
      emailVerifiedAt: new Date(),
      profile: {
        create: {
          city: "Bengaluru",
          experienceLevel: ExperienceLevel.ADVANCED,
          weeklyWorkoutTarget: 5,
          preferredTime: "Morning (6:30 AM)",
        },
      },
      adminProfile: {
        create: {
          department: "Platform Operations",
        },
      },
    },
  });

  const demoMember = await prisma.user.upsert({
    where: { email: "arjun@fitroot.in" },
    update: {},
    create: {
      email: "arjun@fitroot.in",
      name: "Arjun Nair",
      passwordHash: memberPasswordHash,
      role: UserRole.USER,
      emailVerified: true,
      emailVerifiedAt: new Date(),
      profile: {
        create: {
          city: "Bengaluru",
          phone: "+91 98450 11223",
          experienceLevel: ExperienceLevel.INTERMEDIATE,
          weeklyWorkoutTarget: 4,
          preferredTime: "Morning (7:00 AM)",
        },
      },
    },
  });

  const freeMember = await prisma.user.upsert({
    where: { email: "priya@fitroot.in" },
    update: {},
    create: {
      email: "priya@fitroot.in",
      name: "Priya Menon",
      passwordHash: memberPasswordHash,
      role: UserRole.USER,
      emailVerified: true,
      emailVerifiedAt: new Date(),
      profile: {
        create: {
          city: "Mumbai",
          experienceLevel: ExperienceLevel.BEGINNER,
          weeklyWorkoutTarget: 3,
          preferredTime: "Evening (6:30 PM)",
        },
      },
    },
  });

  // Ensure demo member has an active Digital subscription for dashboard demonstration
  const existingDemoSub = await prisma.subscription.findFirst({
    where: { userId: demoMember.id, status: "ACTIVE" },
  });
  if (!existingDemoSub) {
    const start = new Date();
    const end = new Date();
    end.setDate(end.getDate() + 30);
    const sub = await prisma.subscription.create({
      data: {
        userId: demoMember.id,
        membershipId: membershipMap[MembershipTier.DIGITAL],
        billingCycle: "MONTHLY",
        status: "ACTIVE",
        currentPeriodStart: start,
        currentPeriodEnd: end,
      },
    });
    await prisma.payment.upsert({
      where: { razorpayOrderId: "FR-SEED0001" },
      update: {},
      create: {
        userId: demoMember.id,
        subscriptionId: sub.id,
        membershipTier: MembershipTier.DIGITAL,
        billingCycle: "MONTHLY",
        amountInr: 199,
        amountPaise: 19900,
        status: "CAPTURED",
        razorpayOrderId: "FR-SEED0001",
        razorpayPaymentId: "pay_seed_fitroot_001",
        verifiedAt: new Date(),
      },
    });
  }

  // 3. Workout Categories
  const categoryData = [
    { slug: "full-body", name: "Full Body", sortOrder: 1 },
    { slug: "weight-loss", name: "Weight Loss", sortOrder: 2 },
    { slug: "strength-training", name: "Strength Training", sortOrder: 3 },
    { slug: "cardio", name: "Cardio", sortOrder: 4 },
    { slug: "flexibility", name: "Flexibility", sortOrder: 5 },
    { slug: "mobility", name: "Mobility", sortOrder: 6 },
    { slug: "home-workouts", name: "Home Workouts", sortOrder: 7 },
  ];

  const categoryMap: Record<string, string> = {};
  for (const cat of categoryData) {
    const record = await prisma.workoutCategory.upsert({
      where: { slug: cat.slug },
      update: cat,
      create: cat,
    });
    categoryMap[cat.slug] = record.id;
  }

  // 4. Workouts
  const workouts = [
    {
      slug: "20-min-morning-full-body-energiser",
      title: "20-Min Morning Full Body Energiser",
      summary: "Low-impact full-body bodyweight flow built for busy weekday mornings.",
      categorySlug: "full-body",
      level: ExperienceLevel.BEGINNER,
      durationMinutes: 20,
      caloriesEstimate: 165,
      equipment: ["Exercise Mat"],
      videoUrl: "https://www.youtube.com/embed/ml6cT4AZdqI",
      thumbnailUrl: "/images/hero-fitness.jpg",
      requiredTier: MembershipTier.FREE,
      isFeatured: true,
      instructorName: "Rohan Kulkarni",
      instructions: [
        { step: 1, title: "Joint Warm-Up & Arm Circles", duration: "3 min", cues: "Keep shoulders relaxed, rotate through comfortable range of motion, breathe evenly." },
        { step: 2, title: "Bodyweight Squats", duration: "4 min (3 sets × 12 reps)", cues: "Feet shoulder-width apart, brace your core, push hips back as if sitting into a chair." },
        { step: 3, title: "Incline or Knee Push-Ups", duration: "4 min (3 sets × 10 reps)", cues: "Keep body in a straight diagonal line, lower chest with control, exhale as you press up." },
        { step: 4, title: "Alternating Reverse Lunges", duration: "4 min (3 sets × 10/side)", cues: "Step backward softly, keep front knee stacked over ankle, maintain upright torso." },
        { step: 5, title: "Glute Bridges & Dead Bugs", duration: "3 min", cues: "Press through heels on bridges; keep lower back gently pressed to the mat during dead bugs." },
        { step: 6, title: "Guided Cool-Down Stretch", duration: "2 min", cues: "Child's pose and gentle hamstring stretches to bring heart rate down smoothly." },
      ],
      safetyGuidance: [
        "Stop immediately if you feel sharp joint pain, dizziness, or shortness of breath.",
        "Use a sturdy chair or wall for balance during lunges if you are new to lower-body exercises.",
        "Keep water nearby and rest for 30–45 seconds between sets as needed.",
      ],
    },
    {
      slug: "dumbbell-strength-foundations",
      title: "Dumbbell Strength Foundations",
      summary: "Progressive compound strength session targeting legs, back, chest, and core.",
      categorySlug: "strength-training",
      level: ExperienceLevel.INTERMEDIATE,
      durationMinutes: 35,
      caloriesEstimate: 260,
      equipment: ["Pair of Dumbbells (3–8 kg)", "Exercise Mat"],
      videoUrl: "https://www.youtube.com/embed/U0bhE67HuDY",
      thumbnailUrl: "/images/workout-strength.jpg",
      requiredTier: MembershipTier.DIGITAL,
      isFeatured: true,
      instructorName: "Meera Subramanian",
      instructions: [
        { step: 1, title: "Dynamic Mobility Prep", duration: "5 min", cues: "Cat-cow, world's greatest stretch, and scapular wall slides to prepare joints." },
        { step: 2, title: "Goblet Squats", duration: "7 min (4 sets × 10 reps)", cues: "Hold one dumbbell vertically at chest height, keep elbows tucked, descend smoothly." },
        { step: 3, title: "Single-Arm Dumbbell Row", duration: "7 min (3 sets × 12/side)", cues: "Hinge at hips with a flat back, drive elbow toward hip pocket without twisting torso." },
        { step: 4, title: "Floor Chest Press", duration: "6 min (3 sets × 12 reps)", cues: "Lower upper arms gently to the floor at a 45-degree angle from ribs, press smoothly." },
        { step: 5, title: "Romanian Deadlift", duration: "6 min (3 sets × 10 reps)", cues: "Soft bend in knees, slide weights close to thighs, feel tension in hamstrings, squeeze glutes at top." },
        { step: 6, title: "Plank Hold & Stretch", duration: "4 min", cues: "3 × 30-second forearm planks followed by chest opener and hip flexor stretches." },
      ],
      safetyGuidance: [
        "Choose a dumbbell weight where the last 2 reps feel challenging while keeping strict form.",
        "Maintain a neutral spine during all hinging and rowing movements.",
        "Consult a qualified medical professional before starting resistance training if recovering from injury.",
      ],
    },
    {
      slug: "apartment-friendly-cardio-conditioning",
      title: "Apartment-Friendly Cardio Conditioning",
      summary: "Zero-jump metabolic conditioning circuit that builds stamina without disturbing neighbours.",
      categorySlug: "cardio",
      level: ExperienceLevel.BEGINNER,
      durationMinutes: 25,
      caloriesEstimate: 220,
      equipment: ["No Equipment"],
      videoUrl: "https://www.youtube.com/embed/cbKkB3POqaY",
      thumbnailUrl: "/images/workout-cardio.jpg",
      requiredTier: MembershipTier.FREE,
      isFeatured: true,
      instructorName: "Kabir Verma",
      instructions: [
        { step: 1, title: "March & Step-Touch Warm-Up", duration: "4 min", cues: "Light rhythmic marching with overhead reaches to gradually elevate heart rate." },
        { step: 2, title: "Fast Lateral Skater Steps", duration: "5 min (40s work / 20s rest)", cues: "Step wide laterally without jumping, tap back foot, keep knees soft." },
        { step: 3, title: "Standing Cross-Body Knee Drives", duration: "5 min (40s work / 20s rest)", cues: "Drive knee toward opposite elbow briskly while engaging your midsection." },
        { step: 4, title: "Squat-to-Overhead Reach", duration: "5 min (40s work / 20s rest)", cues: "Smooth rhythmic squats rising onto balls of feet with arms reaching tall." },
        { step: 5, title: "Walkout Inchworms", duration: "4 min", cues: "Hinge down, walk hands to high plank, pause one beat, walk hands back to standing." },
        { step: 6, title: "Deep Breathing Cool-Down", duration: "2 min", cues: "Slow nasal inhales for 4 counts, long exhales for 6 counts, gentle calf stretch." },
      ],
      safetyGuidance: [
        "Wear supportive training shoes or exercise on a non-slip surface.",
        "Pace yourself using the talk test—you should be able to speak short sentences.",
        "Take extra recovery time whenever your form starts to break down.",
      ],
    },
    {
      slug: "desk-recovery-mobility-flexibility",
      title: "Desk Recovery Mobility & Flexibility",
      summary: "Unwind tight hips, rounded shoulders, and stiff lower backs after long workdays.",
      categorySlug: "mobility",
      level: ExperienceLevel.BEGINNER,
      durationMinutes: 18,
      caloriesEstimate: 85,
      equipment: ["Exercise Mat", "Towel or Strap (Optional)"],
      videoUrl: "https://www.youtube.com/embed/g_tea8ZNk5A",
      thumbnailUrl: "/images/workout-mobility.jpg",
      requiredTier: MembershipTier.FREE,
      isFeatured: true,
      instructorName: "Neha Iyer",
      instructions: [
        { step: 1, title: "Neck & Thoracic Openers", duration: "3 min", cues: "Slow chin tucks and seated thoracic rotations without forcing end range." },
        { step: 2, title: "Cat-Cow & Thread the Needle", duration: "4 min", cues: "Coordinate gentle spinal flexion and extension with steady breathing." },
        { step: 3, title: "90/90 Hip Switches", duration: "4 min", cues: "Sit tall, rotate knees smoothly side to side to lubricate hip joints." },
        { step: 4, title: "Low Lunge Hip Flexor Stretch", duration: "4 min", cues: "Pad back knee with folded mat, gently tuck pelvis forward to feel front-hip release." },
        { step: 5, title: "Supine Spinal Twist & Savasana", duration: "3 min", cues: "Keep both shoulders resting heavy toward the floor and let breath slow." },
      ],
      safetyGuidance: [
        "Stretch to mild, comfortable tension—never push into sharp pain or numbness.",
        "Place a folded towel beneath knees or hips if you experience floor discomfort.",
      ],
    },
    {
      slug: "fat-burn-metabolic-home-circuit",
      title: "Metabolic Home Circuit for Weight Management",
      summary: "Balanced bodyweight + cardio interval session designed for steady calorie expenditure.",
      categorySlug: "weight-loss",
      level: ExperienceLevel.INTERMEDIATE,
      durationMinutes: 30,
      caloriesEstimate: 295,
      equipment: ["Exercise Mat", "Water Bottle"],
      videoUrl: "https://www.youtube.com/embed/ml6cT4AZdqI",
      thumbnailUrl: "/images/workout-cardio.jpg",
      requiredTier: MembershipTier.DIGITAL,
      isFeatured: false,
      instructorName: "Kabir Verma",
      instructions: [
        { step: 1, title: "Active Warm-Up", duration: "4 min", cues: "High knees march, torso twists, and bodyweight good mornings." },
        { step: 2, title: "Circuit Block A (3 Rounds)", duration: "10 min", cues: "Reverse lunge + knee drive, slow mountain climbers, and shadow boxing jabs." },
        { step: 3, title: "Circuit Block B (3 Rounds)", duration: "10 min", cues: "Sumo squats, plank shoulder taps, and quick step-out jacks." },
        { step: 4, title: "Core Finisher & Stretch", duration: "6 min", cues: "Hollow holds, bird-dogs, and full-body static cooldown stretches." },
      ],
      safetyGuidance: [
        "Sustainable weight management combines consistent movement, balanced nutrition, and adequate sleep.",
        "Modify high-tempo moves to controlled stepping whenever needed.",
      ],
    },
    {
      slug: "evening-full-body-flexibility-unwind",
      title: "Evening Full-Body Flexibility Unwind",
      summary: "Slow static stretching sequence to improve range of motion and wind down before sleep.",
      categorySlug: "flexibility",
      level: ExperienceLevel.BEGINNER,
      durationMinutes: 15,
      caloriesEstimate: 65,
      equipment: ["Exercise Mat"],
      videoUrl: "https://www.youtube.com/embed/g_tea8ZNk5A",
      thumbnailUrl: "/images/workout-mobility.jpg",
      requiredTier: MembershipTier.FREE,
      isFeatured: false,
      instructorName: "Neha Iyer",
      instructions: [
        { step: 1, title: "Seated Forward Fold", duration: "3 min", cues: "Bend knees slightly so torso rests comfortably toward thighs." },
        { step: 2, title: "Figure-Four Glute Release", duration: "4 min", cues: "Lie on back, cross ankle over opposite thigh, gently draw leg in." },
        { step: 3, title: "Butterfly Inner-Thigh Stretch", duration: "4 min", cues: "Keep spine tall and allow knees to relax naturally with gravity." },
        { step: 4, title: "Legs-Up-the-Wall Recovery", duration: "4 min", cues: "Rest calmly with slow belly breathing." },
      ],
      safetyGuidance: [
        "Avoid bouncing in static stretches; breathe steadily for 30–45 seconds per position.",
      ],
    },
    {
      slug: "no-equipment-living-room-strength",
      title: "No-Equipment Living Room Strength",
      summary: "Advanced tempo bodyweight workout using time-under-tension for real muscle stimulus.",
      categorySlug: "home-workouts",
      level: ExperienceLevel.ADVANCED,
      durationMinutes: 40,
      caloriesEstimate: 340,
      equipment: ["No Equipment", "Sturdy Chair"],
      videoUrl: "https://www.youtube.com/embed/U0bhE67HuDY",
      thumbnailUrl: "/images/workout-strength.jpg",
      requiredTier: MembershipTier.HYBRID,
      isFeatured: false,
      instructorName: "Rohan Kulkarni",
      instructions: [
        { step: 1, title: "Activation & Wrist Prep", duration: "5 min", cues: "Wrist circles, scapular push-ups, and glute bridge holds." },
        { step: 2, title: "Tempo Bulgarian Split Squats", duration: "10 min (4 sets × 8/side)", cues: "3-second descent with rear foot elevated on chair, drive smoothly through front foot." },
        { step: 3, title: "Decline & Tempo Push-Ups", duration: "9 min (4 sets × 10 reps)", cues: "Lower over 3 seconds, brief pause near floor, strong controlled press." },
        { step: 4, title: "Single-Leg Glute Bridge & Pike Push-Ups", duration: "10 min", cues: "Keep hips level on single-leg bridges; look between hands on pike presses." },
        { step: 5, title: "Mobility Cool-Down", duration: "6 min", cues: "Shoulder pass-throughs, pigeon pose, and breathing reset." },
      ],
      safetyGuidance: [
        "Ensure your chair is positioned securely against a wall before split squats.",
        "Scale back to regular squats or standard push-ups if you lose trunk stability.",
      ],
    },
  ];

  const seededWorkouts: { id: string; slug: string }[] = [];
  for (const w of workouts) {
    const { categorySlug, ...rest } = w;
    const record = await prisma.workout.upsert({
      where: { slug: w.slug },
      update: {
        ...rest,
        categoryId: categoryMap[categorySlug],
      },
      create: {
        ...rest,
        categoryId: categoryMap[categorySlug],
      },
    });
    seededWorkouts.push({ id: record.id, slug: record.slug });
  }

  // Seed workout completions & favourites for demo member
  const completionCount = await prisma.workoutCompletion.count({
    where: { userId: demoMember.id },
  });
  if (completionCount === 0) {
    const now = new Date();
    const daysAgo = (d: number) => {
      const dt = new Date(now);
      dt.setDate(dt.getDate() - d);
      return dt;
    };
    await prisma.workoutCompletion.createMany({
      data: [
        { userId: demoMember.id, workoutId: seededWorkouts[0].id, durationMinutes: 20, completedAt: daysAgo(0), notes: "Felt energised before office standup." },
        { userId: demoMember.id, workoutId: seededWorkouts[1].id, durationMinutes: 35, completedAt: daysAgo(1), notes: "Used 5kg dumbbells on goblet squats." },
        { userId: demoMember.id, workoutId: seededWorkouts[2].id, durationMinutes: 25, completedAt: daysAgo(2), notes: "Kept steady pace all 4 blocks." },
        { userId: demoMember.id, workoutId: seededWorkouts[3].id, durationMinutes: 18, completedAt: daysAgo(3), notes: "Hips feel much looser." },
        { userId: demoMember.id, workoutId: seededWorkouts[0].id, durationMinutes: 20, completedAt: daysAgo(5) },
      ],
    });
    await prisma.favouriteWorkout.createMany({
      data: [
        { userId: demoMember.id, workoutId: seededWorkouts[0].id },
        { userId: demoMember.id, workoutId: seededWorkouts[1].id },
      ],
      skipDuplicates: true,
    });
    await prisma.fitnessGoal.createMany({
      data: [
        { userId: demoMember.id, title: "Complete 4 home workouts per week", category: "Consistency", targetValue: 4, currentValue: 3, unit: "workouts/week" },
        { userId: demoMember.id, title: "Hit 120 active minutes every week", category: "Stamina", targetValue: 120, currentValue: 98, unit: "minutes/week" },
        { userId: demoMember.id, title: "Evening mobility flow 3 days/week", category: "Mobility", targetValue: 3, currentValue: 2, unit: "sessions/week" },
      ],
    });
  }

  // 5. Community Events
  const futureDate = (daysAhead: number, hour: number) => {
    const dt = new Date();
    dt.setDate(dt.getDate() + daysAhead);
    dt.setHours(hour, 30, 0, 0);
    return dt;
  };

  const events = [
    {
      slug: "cubbon-park-sunrise-walking-club",
      title: "Cubbon Park Sunrise Walking Club",
      description: "A welcoming 5 km guided morning walk with light warm-up drills, conversation pacing, and post-walk mobility stretches.",
      category: EventCategory.WALKING_CLUB,
      eventDate: futureDate(4, 6),
      durationMinutes: 75,
      locationName: "Cubbon Park Bandstand",
      city: "Bengaluru",
      address: "Kasturba Road, Near Central Library, Bengaluru 560001",
      mapUrl: "https://maps.google.com/?q=Cubbon+Park+Bengaluru",
      latitude: 12.9763,
      longitude: 77.5929,
      hostName: "Rohan Kulkarni",
      capacity: 40,
      bookedSeats: 18,
      imageUrl: "/images/community-walk.jpg",
      requiredTier: MembershipTier.FREE,
    },
    {
      slug: "saturday-outdoor-strength-circuit",
      title: "Saturday Outdoor Strength & Conditioning",
      description: "Coach-led bodyweight and resistance band group session scaled for beginners and intermediates.",
      category: EventCategory.WEEKEND_WORKOUT,
      eventDate: futureDate(6, 7),
      durationMinutes: 60,
      locationName: "Indiranagar BDA Park Lawn",
      city: "Bengaluru",
      address: "12th Main Road, HAL 2nd Stage, Indiranagar, Bengaluru 560038",
      mapUrl: "https://maps.google.com/?q=Indiranagar+Bengaluru",
      latitude: 12.9716,
      longitude: 77.6412,
      hostName: "Meera Subramanian",
      capacity: 25,
      bookedSeats: 14,
      imageUrl: "/images/hero-fitness.jpg",
      requiredTier: MembershipTier.HYBRID,
    },
    {
      slug: "marine-drive-coastal-stride-club",
      title: "Marine Drive Morning Stride & Mobility",
      description: "Brisk 4 km coastal walk followed by guided ankle, hip, and posture mobility drills overlooking the promenade.",
      category: EventCategory.GROUP_FITNESS,
      eventDate: futureDate(9, 6),
      durationMinutes: 60,
      locationName: "Marine Drive Promenade (NCPA End)",
      city: "Mumbai",
      address: "Nariman Point, Marine Drive, Mumbai 400021",
      mapUrl: "https://maps.google.com/?q=Marine+Drive+Mumbai",
      latitude: 18.9269,
      longitude: 72.8213,
      hostName: "Kabir Verma",
      capacity: 35,
      bookedSeats: 22,
      imageUrl: "/images/community-walk.jpg",
      requiredTier: MembershipTier.FREE,
    },
    {
      slug: "practical-indian-thali-nutrition-circle",
      title: "Practical Indian Plate Nutrition Workshop",
      description: "Interactive community Q&A with a registered dietitian on building balanced weekday Indian meals without fad rules.",
      category: EventCategory.NUTRITION_SESSION,
      eventDate: futureDate(12, 10),
      durationMinutes: 75,
      locationName: "FITROOT Community Studio, Koramangala",
      city: "Bengaluru",
      address: "80 Feet Road, 4th Block, Koramangala, Bengaluru 560034",
      mapUrl: "https://maps.google.com/?q=Koramangala+Bengaluru",
      latitude: 12.9352,
      longitude: 77.6245,
      hostName: "Dt. Kavita Rao, RD",
      capacity: 30,
      bookedSeats: 11,
      imageUrl: "/images/nutrition-indian.jpg",
      requiredTier: MembershipTier.HYBRID,
    },
  ];

  const seededEvents: { id: string; slug: string }[] = [];
  for (const ev of events) {
    const record = await prisma.communityEvent.upsert({
      where: { slug: ev.slug },
      update: ev,
      create: ev,
    });
    seededEvents.push({ id: record.id, slug: record.slug });
  }

  // Register demo member for first event
  await prisma.eventRegistration.upsert({
    where: {
      userId_eventId: {
        userId: demoMember.id,
        eventId: seededEvents[0].id,
      },
    },
    update: {},
    create: {
      userId: demoMember.id,
      eventId: seededEvents[0].id,
      status: "REGISTERED",
    },
  });

  // 6. Nutrition Articles
  const articles = [
    {
      slug: "building-a-balanced-indian-thali",
      title: "Building a Balanced Everyday Indian Thali",
      excerpt: "A simple visual plate method using familiar dal, sabzi, whole grains, and curd—no exotic ingredients required.",
      category: NutritionCategory.INDIAN_FOOD,
      readTimeMinutes: 5,
      authorName: "Dt. Kavita Rao",
      authorCredential: "Registered Dietitian (RD), M.Sc. Clinical Nutrition",
      imageUrl: "/images/nutrition-indian.jpg",
      keyTakeaways: [
        "Fill half your plate with seasonal vegetables and fresh salads like koshimbir or cucumber-carrot.",
        "Dedicate one quarter to protein sources such as dal, rajma, chana, paneer, eggs, or curd.",
        "Keep one quarter for complex carbohydrates like whole-wheat phulka, brown rice, or millets.",
      ],
      mealExamples: [
        { meal: "Breakfast", items: "Moong dal chilla (2) with mint chutney + 1 katori curd", focus: "Protein & Fibre" },
        { meal: "Lunch", items: "2 multigrain phulkas, 1 katori toor dal, palak sabzi, cucumber salad, buttermilk", focus: "Balanced Energy" },
        { meal: "Dinner", items: "Vegetable khichdi with roasted paneer cubes & sautéed beans", focus: "Light & Satiating" },
      ],
      content: `Healthy eating does not mean abandoning home-cooked Indian food. Traditional Indian meals already include lentils, whole grains, spices, fermented dairy, and seasonal vegetables—the key is proportion.\n\nMost everyday plates skew heavily toward refined carbohydrates while falling short on protein and fibre. By simply rebalancing what is already in your kitchen, you can support steadier afternoon energy and workout recovery.\n\nStart with one practical shift at a time: add a bowl of fresh koshimbir or sautéed greens before serving rice or rotis, and make sure every main meal includes a clear protein anchor such as sprouted moong, rajma, paneer, tofu, eggs, or Greek curd.\n\nThis guide provides general nutrition education for healthy adults. Individual requirements vary based on age, activity level, and health history; consult a registered dietitian or physician for personalised medical nutrition advice.`,
    },
    {
      slug: "everyday-hydration-habits-for-active-routines",
      title: "Hydration Habits for Active Routines in Indian Climates",
      excerpt: "How to stay consistently hydrated across humid summers and workout sessions using simple, practical cues.",
      category: NutritionCategory.HYDRATION,
      readTimeMinutes: 4,
      authorName: "Dr. Siddharth Menon",
      authorCredential: "Sports Nutrition Educator, PhD Exercise Physiology",
      imageUrl: "/images/nutrition-indian.jpg",
      keyTakeaways: [
        "Begin your morning with a full glass of water before tea or coffee.",
        "Drink 250–350 ml roughly 30 minutes prior to exercise and sip steadily afterward.",
        "Pair water with natural local fluids like nimbu pani (lightly salted) or plain chaas on hot days.",
      ],
      mealExamples: [
        { meal: "Pre-Workout", items: "300 ml plain water + 1 small banana (optional)", focus: "Hydration & Light Fuel" },
        { meal: "Mid-Morning", items: "1 glass spiced buttermilk (chaas) with roasted jeera", focus: "Electrolytes & Cooling" },
        { meal: "Post-Walk", items: "Nimbu pani with a pinch of rock salt or tender coconut water", focus: "Fluid Replenishment" },
      ],
      content: `Even mild dehydration can make a 20-minute workout feel significantly harder and contribute to midday fatigue. Rather than forcing large amounts of water at once, build small hydration anchors into your existing routine.\n\nKeep a reusable 750 ml bottle visible at your workstation, sip before each meal, and check simple cues such as pale-straw urine colour as an informal indicator of hydration.\n\nNote: People with kidney, heart, or fluid-restriction conditions should always follow fluid guidelines provided by their physician.`,
    },
    {
      slug: "practical-protein-pairing-for-vegetarian-homes",
      title: "Practical Protein Pairing for Indian Vegetarian Kitchens",
      excerpt: "Everyday dal, legume, soy, and dairy combinations that help active adults meet daily protein needs comfortably.",
      category: NutritionCategory.BALANCED_MEALS,
      readTimeMinutes: 6,
      authorName: "Dt. Kavita Rao",
      authorCredential: "Registered Dietitian (RD), M.Sc. Clinical Nutrition",
      imageUrl: "/images/nutrition-indian.jpg",
      keyTakeaways: [
        "Combine cereals and pulses—like rice + dal or roti + chana—for a complete amino acid profile.",
        "Include curd, paneer, soya chunks, roasted chana, or sprouts as convenient daily boosters.",
        "Spread protein evenly across breakfast, lunch, snack, and dinner instead of loading one meal.",
      ],
      mealExamples: [
        { meal: "Breakfast", items: "Poha topped with roasted peanuts & sprouted moong + 1 glass milk or soy milk", focus: "Morning Protein" },
        { meal: "Evening Snack", items: "Roasted makhana + handful of roasted chana", focus: "Smart Snacking" },
        { meal: "Dinner", items: "Soya bhurji or paneer bhurji with 2 jowar bhakris and mixed salad", focus: "Recovery Meal" },
      ],
      content: `Meeting protein needs in a vegetarian household is completely achievable with thoughtful pantry staples. Instead of relying on expensive specialty products, focus on adding a modest protein component to meals that are usually carb-only.\n\nSimple examples include blending soaked moong dal into dosa batter, stirring hung curd into sandwich spreads, or keeping roasted chana and nuts accessible for 5 PM hunger.\n\nThis content is strictly educational and does not substitute for personalised dietary counselling.`,
    },
    {
      slug: "reading-packaged-food-labels-mindfully",
      title: "Reading Packaged Food Labels Without Food Anxiety",
      excerpt: "Three quick checks on the back of any packet to make calmer, better-informed grocery choices.",
      category: NutritionCategory.AWARENESS,
      readTimeMinutes: 5,
      authorName: "Dt. Meenakshi Joshi",
      authorCredential: "Public Health Nutritionist, M.Sc. Food & Nutrition",
      imageUrl: "/images/nutrition-indian.jpg",
      keyTakeaways: [
        "Check serving size first—nutrition numbers often reflect a fraction of the packet.",
        "Look at the first three ingredients, listed in descending order by weight.",
        "Watch for added sugars and excess sodium in savoury snacks and breakfast cereals.",
      ],
      mealExamples: [
        { meal: "Smart Swap", items: "Plain rolled oats with fresh fruit & cinnamon instead of sugar-glazed cereal", focus: "Lower Added Sugar" },
        { meal: "Smart Swap", items: "Homemade spiced buttermilk instead of sweetened bottled drinks", focus: "Whole-Food Habit" },
      ],
      content: `Front-of-pack claims like "natural", "multigrain", or "fitness" are marketing terms rather than nutritional guarantees. Turning the packet around for 15 seconds gives you clarity without turning grocery shopping into stress.\n\nFocus on overall weekly patterns rather than perfection on a single snack. General nutrition awareness empowers sustainable everyday choices.`,
    },
    {
      slug: "sustainable-eating-habits-over-crash-diets",
      title: "Why Consistent Everyday Meals Outperform Restrictive Diets",
      excerpt: "Understanding hunger cues, regular meal timing, and joyful food habits that last beyond 30 days.",
      category: NutritionCategory.HEALTHY_EATING,
      readTimeMinutes: 5,
      authorName: "Dr. Siddharth Menon",
      authorCredential: "Sports Nutrition Educator, PhD Exercise Physiology",
      imageUrl: "/images/nutrition-indian.jpg",
      keyTakeaways: [
        "Extreme calorie cuts often trigger fatigue, poor workout recovery, and rebound overeating.",
        "Regular meal spacing helps stabilise focus and reduces evening cravings.",
        "Aim for 80% nutrient-dense home meals while leaving room for family celebrations.",
      ],
      mealExamples: [
        { meal: "Midday Fuel", items: "Curd rice with grated carrot, pomegranate & tempering + stir-fried bhindi", focus: "Gut-Friendly Comfort" },
      ],
      content: `Sustainable wellness is built on routines you can comfortably maintain through busy work weeks, travel, and festivals. Rather than eliminating entire food groups without medical indication, prioritise regular meals rich in vegetables, pulses, whole grains, and adequate hydration.\n\nIf you have specific medical conditions such as diabetes, thyroid disorders, or PCOS, please work directly with a qualified doctor or registered clinical dietitian.`,
    },
  ];

  for (const article of articles) {
    await prisma.nutritionArticle.upsert({
      where: { slug: article.slug },
      update: article,
      create: article,
    });
  }

  // 7. Site Contents (FAQs, Sample Testimonials, Hero Config)
  const siteContents = [
    {
      key: "home_faqs",
      section: "FAQ",
      title: "Frequently Asked Questions",
      content: [
        {
          question: "Do I need gym equipment to start with FITROOT?",
          answer: "No. Most FITROOT programmes are designed for home spaces using bodyweight or minimal items like an exercise mat or a pair of light dumbbells.",
        },
        {
          question: "How do offline community events work?",
          answer: "Browse upcoming walking clubs, weekend park workouts, and nutrition workshops in your city, check open seats, and reserve your spot directly from your account.",
        },
        {
          question: "Can I cancel or switch my membership plan?",
          answer: "Yes. You can upgrade, renew, or cancel auto-renewal anytime from your User Dashboard without lock-in contracts.",
        },
        {
          question: "Are the nutrition guides medical diet plans?",
          answer: "No. FITROOT provides practical, evidence-informed nutrition education created by qualified professionals for general wellness. It does not replace personalised medical diagnosis or clinical treatment.",
        },
        {
          question: "How are payments secured?",
          answer: "Pick a plan on the Membership page and it activates instantly. Prices are always calculated on our server, and you can cancel renewal anytime from your dashboard.",
        },
      ],
    },
    {
      key: "sample_testimonials",
      section: "TESTIMONIAL",
      title: "Member Stories (Sample Content)",
      content: [
        {
          name: "Ritu Sharma",
          city: "Bengaluru",
          plan: "Hybrid Member",
          quote: "The 20-minute morning routines fit right before my commute, and the Sunday Cubbon Park walk turned exercise into something I genuinely look forward to.",
          isSample: true,
        },
        {
          name: "Vikramaditya Rao",
          city: "Pune",
          plan: "Digital Member",
          quote: "Having structured home strength sessions at ₹199 a month removed every excuse I had. Tracking my weekly streak kept me consistent for three straight months.",
          isSample: true,
        },
        {
          name: "Sneha Kulkarni",
          city: "Mumbai",
          plan: "Hybrid Member",
          quote: "The Indian thali nutrition guides finally made healthy eating feel realistic for our family kitchen—no complicated meal prep or expensive ingredients.",
          isSample: true,
        },
      ],
    },
    {
      key: "hero_settings",
      section: "HERO",
      title: "Homepage Hero Configuration",
      content: {
        heading: "Your Fitness Journey Starts Here.",
        supportingText: "Build healthier habits with guided workouts, community motivation and practical nutrition education.",
        tagline: "Fitness that fits your life.",
      },
    },
  ];

  for (const item of siteContents) {
    await prisma.siteContent.upsert({
      where: { key: item.key },
      update: item,
      create: item,
    });
  }

  // 8. Welcome Notifications
  const notifCount = await prisma.notification.count({ where: { userId: demoMember.id } });
  if (notifCount === 0) {
    await prisma.notification.createMany({
      data: [
        {
          userId: demoMember.id,
          type: "WORKOUT",
          title: "4-day fitness streak active",
          message: "Complete one more session today to extend your weekly momentum.",
          linkUrl: "/workouts",
        },
        {
          userId: demoMember.id,
          type: "EVENT",
          title: "Cubbon Park Sunrise Walking Club confirmed",
          message: "Your seat is reserved. Arrive 10 minutes early near the Bandstand.",
          linkUrl: "/dashboard/events",
        },
      ],
    });
  }

  console.log("FITROOT seed complete!", {
    admin: adminUser.email,
    demoMember: demoMember.email,
    freeMember: freeMember.email,
    workouts: seededWorkouts.length,
    events: seededEvents.length,
    articles: articles.length,
  });
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
