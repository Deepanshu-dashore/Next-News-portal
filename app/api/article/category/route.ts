import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/backend/db/connect";
import { Category } from "@/backend/models/catergory.model";
import { FallbackNewsStore, withNewsFallback } from "@/backend/lib/fallbackNews";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const limit = searchParams.get("limit");
    const limitNum = limit ? parseInt(limit, 10) : undefined;

    const categories = await withNewsFallback(
      async () => {
        await connectDB();
        let query = Category.find({ isActive: true });
        if (limitNum && !isNaN(limitNum)) {
          query = query.limit(limitNum);
        }
        return await query.exec();
      },
      () => FallbackNewsStore.getActiveCategories(limitNum)
    );

    return NextResponse.json({
      success: true,
      message: "Categories fetched successfully",
      data: categories
    });
  } catch (error: any) {
    console.error("Error fetching categories:", error);
    return NextResponse.json(
      { error: "Failed to fetch categories" },
      { status: 500 }
    );
  }
}
