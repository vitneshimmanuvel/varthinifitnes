import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { AuthError, requireAdmin } from "@/lib/auth";
import { nutritionAdminSchema } from "@/lib/validations";
import { slugify } from "@/lib/utils";

export async function GET() {
  try {
    await requireAdmin();
    const articles = await prisma.nutritionArticle.findMany({
      orderBy: { publishedAt: "desc" },
    });
    return NextResponse.json({ articles });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: "Failed to load articles" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const parsed = nutritionAdminSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid article" },
        { status: 400 }
      );
    }

    const slug = parsed.data.slug ? slugify(parsed.data.slug) : slugify(parsed.data.title);
    const article = await prisma.nutritionArticle.create({
      data: {
        ...parsed.data,
        slug,
      },
    });
    return NextResponse.json({ article }, { status: 201 });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: "Failed to create article" }, { status: 500 });
  }
}
