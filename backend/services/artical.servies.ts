import connectDB from "../db/connect";
import { Artical } from "../models/articals.model";
import { FallbackNewsStore, withNewsFallback } from "../lib/fallbackNews";

export class ArticalService {
    // Artical service methods

    static async createArtical(data: any) {
        await connectDB();
        return await Artical.create(data);
    }

    static async getAllArticals(filters: { status?: string; authorId?: string } = {}) {
        return withNewsFallback(
            async () => {
                await connectDB();
                const query: any = {};
                if (filters.status && filters.status !== 'all') {
                    query.status = filters.status;
                }
                if (filters.authorId) {
                    query.authorId = filters.authorId;
                }
                return await Artical.find(query)
                    .populate('categoryId', 'name slug')
                    .populate('authorId', 'name email role')
                    .populate('approvedBy', 'name role')
                    .sort({ createdAt: -1 });
            },
            () => FallbackNewsStore.getAllArticals(filters)
        );
    }

    static async getArticalById(id: string) {
        return withNewsFallback(
            async () => {
                await connectDB();
                return await Artical.findById(id)
                    .populate('categoryId', 'name slug')
                    .populate('authorId', 'name email');
            },
            () => FallbackNewsStore.getArticalById(id)
        );
    }

    static async getArticalBySlug(slug: string) {
        return withNewsFallback(
            async () => {
                await connectDB();
                return await Artical.findOne({ slug })
                    .populate('categoryId', 'name slug')
                    .populate('authorId', 'name email');
            },
            () => FallbackNewsStore.getArticalBySlug(slug)
        );
    }

    static async getArticalsByCategory(categoryId: string) {
        return withNewsFallback(
            async () => {
                await connectDB();
                return await Artical.find({ categoryId, status: 'published' })
                    .populate('categoryId', 'name slug')
                    .populate('authorId', 'name email')
                    .sort({ publishedAt: -1 });
            },
            () => FallbackNewsStore.getArticalsByCategory(categoryId)
        );
    }

    static async getArticalsByCategorySlug(slug: string) {
        return withNewsFallback(
            async () => {
                await connectDB();
                const Category = (await import('../models/catergory.model')).Category;
                const category = await Category.findOne({ slug });
                if (!category) {
                    return [];
                }
                return await Artical.find({ categoryId: category._id, status: 'published' })
                    .populate('categoryId', 'name slug')
                    .populate('authorId', 'name email')
                    .sort({ publishedAt: -1 });
            },
            () => FallbackNewsStore.getArticalsByCategorySlug(slug)
        );
    }

    static async updateArtical(id: string, data: any) {
        await connectDB();
        return await Artical.findByIdAndUpdate(id, data, { new: true })
            .populate('categoryId', 'name slug')
            .populate('authorId', 'name email');
    }   

    static async deleteArtical(id: string) {
        await connectDB();
        return await Artical.findByIdAndDelete(id);
    }       

    static async getPublishedArticals(filters: any = {}) {
        return withNewsFallback(
            async () => {
                await connectDB();
                const query: any = { status: 'published' };

                if (filters.isFeatured) query.isFeatured = true;
                if (filters.isEditorPick) query.isEditorPick = true;
                if (filters.isBreaking) query.isBreaking = true;
                if (filters.region) query.region = new RegExp(`^${filters.region}$`, 'i'); // Case insensitive match

                let dbQuery = Artical.find(query)
                    .populate('categoryId', 'name slug')
                    .populate('authorId', 'name email')
                    .sort({ publishedAt: -1 });

                if (filters.limit) {
                    dbQuery = dbQuery.limit(parseInt(filters.limit));
                }

                return await dbQuery;
            },
            () => FallbackNewsStore.getPublishedArticals(filters)
        );
    }   

    static async getBreakingNews() {
        return withNewsFallback(
            async () => {
                await connectDB();
                const breaking = await Artical.find({ isBreaking: true, status: 'published' })
                    .populate('categoryId', 'name slug')
                    .populate('authorId', 'name email')
                    .sort({ publishedAt: -1 });

                if (!breaking || breaking.length === 0) {
                    return await Artical.find({ status: 'published' })
                        .populate('categoryId', 'name slug')
                        .populate('authorId', 'name email')
                        .sort({ publishedAt: -1 })
                        .limit(10);
                }
                return breaking;
            },
            () => FallbackNewsStore.getBreakingNews()
        );
    }

    static async getBreakingNewsTitles() {
        return withNewsFallback(
            async () => {
                await connectDB();
                const breaking = await Artical.find({ isBreaking: true, status: 'published' })
                    .select('title slug')
                    .sort({ publishedAt: -1 });
                
                // Fallback to latest articles if no breaking news found
                if (!breaking || breaking.length === 0) {
                    return await Artical.find({ status: 'published' })
                        .select('title slug')
                        .sort({ publishedAt: -1 })
                        .limit(10);
                }
                return breaking;
            },
            () => FallbackNewsStore.getBreakingNewsTitles()
        );
    }

    static async getRegionalNews() {
        return withNewsFallback(
            async () => {
                await connectDB();
                return await Artical.find({ region: { $exists: true, $ne: null }, status: 'published' })
                    .populate('categoryId', 'name slug')
                    .populate('authorId', 'name email')
                    .sort({ publishedAt: -1 });
            },
            () => FallbackNewsStore.getRegionalNews()
        );
    }

    static async getLatestArticlesTitles(limit = 20) {
        return withNewsFallback(
            async () => {
                await connectDB();
                return await Artical.find({ status: 'published' })
                    .select('title slug')
                    .sort({ publishedAt: -1 })
                    .limit(limit);
            },
            () => FallbackNewsStore.getLatestArticlesTitles(limit)
        );
    }

    static async getArticalsByStatus(status: string) {
        return withNewsFallback(
            async () => {
                await connectDB();
                return await Artical.find({ status })
                    .populate('categoryId', 'name slug')
                    .populate('authorId', 'name email')
                    .sort({ createdAt: -1 });
            },
            () => FallbackNewsStore.getArticalsByStatus(status)
        );
    }

    static async getAllArticalWithCategory(limitPerCategory = 5) {
        return withNewsFallback(
            async () => {
                await connectDB();

                return await Artical.aggregate([
                    {
                        $match: { status: "published" }
                    },
                    {
                        $lookup: {
                            from: "categories",
                            localField: "categoryId",
                            foreignField: "_id",
                            as: "category"
                        }
                    },
                    { $unwind: "$category" },
                    {
                        $lookup: {
                            from: "users", 
                            localField: "authorId",
                            foreignField: "_id",
                            as: "author"
                        }
                    },
                    { $unwind: "$author" },
                    {
                        $sort: { publishedAt: -1 }
                    },
                    {
                        $group: {
                            _id: "$category._id",
                            categoryName: { $first: "$category.name" },
                            categoryDescription: { $first: "$category.description" },
                            articles: {
                                $push: {
                                    _id: "$_id",
                                    title: "$title",
                                    slug: "$slug",
                                    excerpt: "$excerpt",
                                    heroImageUrl: "$heroImageUrl",
                                    publishedAt: "$publishedAt",
                                    readTimeMinutes: "$readTimeMinutes",
                                    isFeatured: "$isFeatured",
                                    author: {
                                        _id: "$author._id",
                                        name: "$author.name",
                                        avatarUrl: "$author.avatarUrl"
                                    }
                                }
                            }
                        }
                    },
                    {
                        $project: {
                            categoryName: 1,
                            categoryDescription: 1,
                            articles: { $slice: ["$articles", limitPerCategory] }
                        }
                    },
                    {
                        $sort: { categoryName: 1 }
                    }
                ]);
            },
            () => FallbackNewsStore.getAllArticalWithCategory(limitPerCategory)
        );
    }

    static async getTopHighlights(limit = 10) {
        return withNewsFallback(
            async () => {
                await connectDB();
                return await Artical.aggregate([
                    { $match: { status: 'published' } },
                    { $sort: { publishedAt: -1 } },
                    {
                        $group: {
                            _id: '$categoryId',
                            article: { $first: '$$ROOT' }
                        }
                    },
                    { $limit: limit },
                    { $replaceRoot: { newRoot: '$article' } },
                    {
                        $lookup: {
                            from: 'categories',
                            localField: 'categoryId',
                            foreignField: '_id',
                            as: 'category'
                        }
                    },
                    { $unwind: '$category' },
                    {
                        $lookup: {
                            from: 'users',
                            localField: 'authorId',
                            foreignField: '_id',
                            as: 'author'
                        }
                    },
                    { $unwind: '$author' },
                    { $sort: { publishedAt: -1 } }
                ]);
            },
            () => FallbackNewsStore.getTopHighlights(limit)
        );
    }


    static async getArticalsByAuthor(authorId: string) {
        return withNewsFallback(
            async () => {
                await connectDB();
                return await Artical.find({ authorId })
                    .populate('categoryId', 'name slug')
                    .populate('authorId', 'name email')
                    .sort({ createdAt: -1 });
            },
            () => FallbackNewsStore.getAllArticals({ authorId })
        );
    }

    static async getEditorPicks(limit = 4) {
        return withNewsFallback(
            async () => {
                await connectDB();
                const picks = await Artical.find({ isEditorPick: true, status: 'published' })
                    .populate('categoryId', 'name slug')
                    .populate('authorId', 'name email')
                    .sort({ publishedAt: -1 })
                    .limit(limit);

                if (!picks || picks.length === 0) {
                    return await Artical.find({ status: 'published' })
                        .populate('categoryId', 'name slug')
                        .populate('authorId', 'name email')
                        .sort({ publishedAt: -1 })
                        .limit(limit);
                }
                return picks;
            },
            () => FallbackNewsStore.getEditorPicks(limit)
        );
    }

    static async searchArticals(query?: string, categoryFilter?: string, regionFilter?: string) {
        return withNewsFallback(
            async () => {
                await connectDB();
                const conditions: any[] = [{ status: 'published' }];

                if (query && query.trim()) {
                    const trimmed = query.trim();
                    conditions.push({
                        $or: [
                            { title: { $regex: trimmed, $options: 'i' } },
                            { summary: { $regex: trimmed, $options: 'i' } },
                            { excerpt: { $regex: trimmed, $options: 'i' } },
                            { tags: { $regex: trimmed, $options: 'i' } },
                        ],
                    });
                }

                if (categoryFilter && categoryFilter !== 'all') {
                    const Category = (await import('../models/catergory.model')).Category;
                    const isObjectId = /^[0-9a-fA-F]{24}$/.test(categoryFilter);
                    if (isObjectId) {
                        conditions.push({ categoryId: categoryFilter });
                    } else {
                        const cat = await Category.findOne({
                            $or: [
                                { slug: categoryFilter.toLowerCase() },
                                { name: new RegExp(`^${categoryFilter}$`, 'i') },
                            ],
                        });
                        if (!cat) {
                            return [];
                        }
                        conditions.push({ categoryId: cat._id });
                    }
                }

                if (regionFilter && regionFilter !== 'all') {
                    conditions.push({ region: new RegExp(`^${regionFilter}$`, 'i') });
                }

                return await Artical.find({ $and: conditions })
                    .populate('categoryId', 'name slug')
                    .populate('authorId', 'name email')
                    .sort({ publishedAt: -1, createdAt: -1 });
            },
            () => FallbackNewsStore.searchArticals(query, categoryFilter, regionFilter)
        );
    }

    static async getArchiveArticles(options: {
        year?: string;
        month?: string;
        category?: string;
        q?: string;
        status?: string;
        page?: number;
        limit?: number;
    }) {
        return withNewsFallback(
            async () => {
                await connectDB();
                const conditions: any[] = [];

                if (options.status === 'archived') {
                    conditions.push({ status: 'archived' });
                } else if (options.status === 'published') {
                    conditions.push({ status: 'published' });
                } else {
                    conditions.push({ status: { $in: ['published', 'archived'] } });
                }

                if (options.q && options.q.trim()) {
                    const trimmed = options.q.trim();
                    conditions.push({
                        $or: [
                            { title: { $regex: trimmed, $options: 'i' } },
                            { summary: { $regex: trimmed, $options: 'i' } },
                            { tags: { $regex: trimmed, $options: 'i' } },
                        ],
                    });
                }

                if (options.category && options.category !== 'all') {
                    const Category = (await import('../models/catergory.model')).Category;
                    const isObjectId = /^[0-9a-fA-F]{24}$/.test(options.category);
                    if (isObjectId) {
                        conditions.push({ categoryId: options.category });
                    } else {
                        const cat = await Category.findOne({ slug: options.category.toLowerCase() });
                        if (!cat) {
                            return { articles: [], total: 0, page: 1, totalPages: 1, years: [] };
                        }
                        conditions.push({ categoryId: cat._id });
                    }
                }

                if (options.year && options.year !== 'all') {
                    const y = parseInt(options.year, 10);
                    if (!isNaN(y)) {
                        const m = options.month && options.month !== 'all' ? parseInt(options.month, 10) : null;
                        const startDate = m && !isNaN(m) ? new Date(y, m - 1, 1) : new Date(y, 0, 1);
                        const endDate = m && !isNaN(m) ? new Date(y, m, 1) : new Date(y + 1, 0, 1);
                        conditions.push({
                            $or: [
                                { publishedAt: { $gte: startDate, $lt: endDate } },
                                { publishedAt: { $exists: false }, createdAt: { $gte: startDate, $lt: endDate } },
                            ],
                        });
                    }
                }

                const filter = conditions.length > 0 ? { $and: conditions } : {};
                const page = Math.max(1, options.page || 1);
                const limit = Math.min(50, Math.max(1, options.limit || 12));
                const skip = (page - 1) * limit;

                const [articles, total, yearDocs] = await Promise.all([
                    Artical.find(filter)
                        .populate('categoryId', 'name slug')
                        .populate('authorId', 'name email')
                        .sort({ publishedAt: -1, createdAt: -1 })
                        .skip(skip)
                        .limit(limit),
                    Artical.countDocuments(filter),
                    Artical.aggregate([
                        { $match: { status: { $in: ['published', 'archived'] } } },
                        { $project: { year: { $year: { $ifNull: ['$publishedAt', '$createdAt'] } } } },
                        { $group: { _id: '$year' } },
                        { $sort: { _id: -1 } },
                    ]),
                ]);

                return {
                    articles,
                    total,
                    page,
                    totalPages: Math.max(1, Math.ceil(total / limit)),
                    years: yearDocs.map((d: any) => d._id).filter(Boolean),
                };
            },
            () => FallbackNewsStore.getArchiveArticles(options)
        );
    }

}