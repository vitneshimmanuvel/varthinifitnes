import { z } from "zod";

export const signupSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().trim().email("Enter a valid email address").toLowerCase(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(72)
    .regex(/[A-Z]/, "Include at least one uppercase letter")
    .regex(/[a-z]/, "Include at least one lowercase letter")
    .regex(/[0-9]/, "Include at least one number"),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").toLowerCase(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(16, "Invalid reset token"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(72)
    .regex(/[A-Z]/, "Include at least one uppercase letter")
    .regex(/[a-z]/, "Include at least one lowercase letter")
    .regex(/[0-9]/, "Include at least one number"),
});

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().max(20).optional().nullable(),
  city: z.string().trim().max(60).optional().nullable(),
  bio: z.string().trim().max(300).optional().nullable(),
  experienceLevel: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]),
  weeklyWorkoutTarget: z.number().int().min(1).max(14),
  preferredTime: z.string().trim().max(40).optional().nullable(),
});

export const goalCreateSchema = z.object({
  title: z.string().trim().min(3).max(100),
  category: z.enum(["Consistency", "Strength", "Stamina", "Mobility", "Habit"]),
  targetValue: z.number().int().min(1).max(1000),
  currentValue: z.number().int().min(0).max(1000).optional(),
  unit: z.string().trim().min(1).max(30),
});

export const goalUpdateSchema = z.object({
  currentValue: z.number().int().min(0).max(1000).optional(),
  isCompleted: z.boolean().optional(),
  title: z.string().trim().min(3).max(100).optional(),
});

export const workoutCompleteSchema = z.object({
  durationMinutes: z.number().int().min(1).max(240).optional(),
  notes: z.string().trim().max(300).optional().nullable(),
});

export const workoutAdminSchema = z.object({
  title: z.string().trim().min(3).max(120),
  slug: z.string().trim().min(3).max(140).optional(),
  summary: z.string().trim().min(10).max(400),
  categoryId: z.string().min(1),
  level: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]),
  durationMinutes: z.number().int().min(5).max(180),
  caloriesEstimate: z.number().int().min(20).max(1500).default(180),
  equipment: z.array(z.string().trim()).default([]),
  videoUrl: z.string().trim().url().optional().nullable().or(z.literal("")),
  thumbnailUrl: z.string().trim().min(1),
  instructions: z
    .array(
      z.object({
        step: z.number().int().min(1),
        title: z.string().trim().min(2),
        duration: z.string().trim().min(1),
        cues: z.string().trim().min(4),
      })
    )
    .min(1),
  safetyGuidance: z.array(z.string().trim().min(4)).min(1),
  requiredTier: z.enum(["FREE", "DIGITAL", "HYBRID"]).default("FREE"),
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(true),
  instructorName: z.string().trim().min(2).max(80).default("FITROOT Coach"),
});

export const eventAdminSchema = z.object({
  title: z.string().trim().min(3).max(120),
  slug: z.string().trim().min(3).max(140).optional(),
  description: z.string().trim().min(10).max(1000),
  category: z.enum(["WALKING_CLUB", "WEEKEND_WORKOUT", "GROUP_FITNESS", "NUTRITION_SESSION"]),
  eventDate: z.string().datetime(),
  durationMinutes: z.number().int().min(15).max(360).default(60),
  locationName: z.string().trim().min(2).max(120),
  city: z.string().trim().min(2).max(80),
  address: z.string().trim().min(5).max(240),
  mapUrl: z.string().trim().url().optional().nullable().or(z.literal("")),
  hostName: z.string().trim().min(2).max(80),
  capacity: z.number().int().min(1).max(500),
  imageUrl: z.string().trim().min(1),
  requiredTier: z.enum(["FREE", "DIGITAL", "HYBRID"]).default("FREE"),
  isPublished: z.boolean().default(true),
});

export const nutritionAdminSchema = z.object({
  title: z.string().trim().min(3).max(140),
  slug: z.string().trim().min(3).max(160).optional(),
  excerpt: z.string().trim().min(10).max(400),
  content: z.string().trim().min(30),
  category: z.enum([
    "HEALTHY_EATING",
    "BALANCED_MEALS",
    "INDIAN_FOOD",
    "HYDRATION",
    "AWARENESS",
  ]),
  readTimeMinutes: z.number().int().min(1).max(30).default(5),
  authorName: z.string().trim().min(2).max(80),
  authorCredential: z.string().trim().min(2).max(120),
  imageUrl: z.string().trim().min(1),
  keyTakeaways: z.array(z.string().trim().min(3)).default([]),
  mealExamples: z
    .array(
      z.object({
        meal: z.string().trim().min(2),
        items: z.string().trim().min(4),
        focus: z.string().trim().min(2),
      })
    )
    .optional(),
  isPublished: z.boolean().default(true),
});

export const createOrderSchema = z.object({
  tier: z.enum(["DIGITAL", "HYBRID"]),
  billingCycle: z.enum(["MONTHLY", "YEARLY"]),
});

export const verifyPaymentSchema = z.object({
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().min(1),
  razorpaySignature: z.string().min(1),
});

export const siteContentSchema = z.object({
  key: z.string().trim().min(2).max(80),
  section: z.enum(["HERO", "FAQ", "TESTIMONIAL", "FOOTER"]),
  title: z.string().trim().min(2).max(120),
  content: z.unknown(),
  isActive: z.boolean().default(true),
});
