import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/khandwa-news-portal';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
    bio: { type: String },
    isActive: { type: Boolean, default: true },
    role: { type: String, enum: ['admin', 'author', 'editor', 'reader'], default: 'author' },
  },
  { timestamps: true }
);

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String },
    isActive: { type: Boolean, default: true },
    slug: { type: String, unique: true },
  },
  { timestamps: true }
);

const articleSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    content: { type: String, required: true },
    excerpt: { type: String, required: true },
    summary: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    categoryId: { type: mongoose.Types.ObjectId, ref: 'Category', required: true },
    authorId: { type: mongoose.Types.ObjectId, ref: 'User', required: true },
    heroImageUrl: { type: String, required: true },
    tags: { type: [String], default: [] },
    readTimeMinutes: { type: Number, default: 4 },
    region: { type: String, default: 'Khandwa' },
    status: {
      type: String,
      enum: ['draft', 'pending', 'published', 'rejected', 'archived'],
      default: 'published',
    },
    isFeatured: { type: Boolean, default: false },
    isEditorPick: { type: Boolean, default: false },
    isBreaking: { type: Boolean, default: false },
    publishedAt: { type: Date },
    viewCount: { type: [String], default: [] },
    likes: { type: [String], default: [] },
  },
  { timestamps: true }
);

const commentSchema = new mongoose.Schema(
  {
    articleId: { type: mongoose.Types.ObjectId, ref: 'Artical', required: true },
    authorName: { type: String, required: true },
    authorEmail: { type: String },
    content: { type: String, required: true },
    status: { type: String, enum: ['approved', 'pending', 'rejected'], default: 'approved' },
    likes: { type: [String], default: [] },
  },
  { timestamps: true }
);

const User = mongoose.models.User || mongoose.model('User', userSchema);
const Category = mongoose.models.Category || mongoose.model('Category', categorySchema);
const Artical = mongoose.models.Artical || mongoose.model('Artical', articleSchema);
const Comment = mongoose.models.Comment || mongoose.model('Comment', commentSchema);

async function seed() {
  await mongoose.connect(MONGODB_URI);
  console.log('Connected to MongoDB:', MONGODB_URI);

  const passwordHash = await bcrypt.hash('Khandwa@123', 10);

  const usersData = [
    { name: 'Portal Admin', email: 'admin@khandwanews.in', role: 'admin', bio: 'Chief Administrator of Khandwa News Portal' },
    { name: 'Chief Editor', email: 'editor@khandwanews.in', role: 'editor', bio: 'Senior Desk Editor for Khandwa & Nimar region' },
    { name: 'Khandwa Reporter', email: 'journalist@khandwanews.in', role: 'author', bio: 'Field Journalist covering Khandwa civic & education beats' },
    { name: 'Local Reader', email: 'reader@khandwanews.in', role: 'reader', bio: 'Community reader from Khandwa' },
  ];

  const users = {};
  for (const u of usersData) {
    const doc = await User.findOneAndUpdate(
      { email: u.email },
      { ...u, passwordHash, isActive: true },
      { upsert: true, new: true }
    );
    users[u.role] = doc;
  }

  const categoriesData = [
    { name: 'Local News', slug: 'local-news', description: 'Civic updates, municipal developments, and local events across Khandwa district.' },
    { name: 'Politics', slug: 'politics', description: 'Governance, district administration, and regional political news.' },
    { name: 'Education', slug: 'education', description: 'University announcements, exam schedules, and campus news including CVRU Khandwa.' },
    { name: 'Sports', slug: 'sports', description: 'District tournaments, college athletics, and regional sports updates.' },
    { name: 'Business', slug: 'business', description: 'Khandwa mandi prices, cotton and soybean markets, and local enterprise.' },
    { name: 'Entertainment', slug: 'entertainment', description: 'Nimar culture, festivals, art, and community events.' },
    { name: 'Technology', slug: 'technology', description: 'Digital initiatives, startups, and tech education in Madhya Pradesh.' },
  ];

  const categories = {};
  for (const c of categoriesData) {
    const doc = await Category.findOneAndUpdate(
      { slug: c.slug },
      { ...c, isActive: true },
      { upsert: true, new: true }
    );
    categories[c.slug] = doc;
  }

  const sampleArticles = [
    {
      title: 'Khandwa Smart City & Municipal Water Supply Upgrade Enters Final Phase',
      slug: 'khandwa-municipal-water-supply-upgrade-final-phase',
      excerpt: 'Civic authorities announce completion milestones for Narmada pipeline expansion serving core Khandwa wards.',
      summary: 'Khandwa Municipal Corporation confirms improved daily water supply schedules and new distribution lines across major residential colonies.',
      content: '<p>Khandwa Municipal Corporation officials inspected the upgraded Narmada water distribution network today, confirming that several residential wards will receive steadier morning pressure starting next week.</p><p>Residents in Anand Nagar, Padawa, and Rameshwar Ward welcomed the infrastructure improvements aimed at summer water security.</p>',
      categoryId: categories['local-news']._id,
      authorId: users.author._id,
      heroImageUrl: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=1200&q=80',
      tags: ['Khandwa', 'Civic', 'Water Supply'],
      region: 'Khandwa',
      status: 'published',
      isFeatured: true,
      isBreaking: true,
      isEditorPick: true,
      publishedAt: new Date(),
    },
    {
      title: 'Dr. C. V. Raman University Khandwa Hosts MERN Full Stack Tech Showcase',
      slug: 'cvru-khandwa-hosts-mern-full-stack-tech-showcase',
      excerpt: 'Students present live digital platforms including Khandwa News Portal during the internship showcase.',
      summary: 'Computer science and engineering interns at Dr. C. V. Raman University, Khandwa demonstrated real-world MERN full-stack projects built for regional needs.',
      content: '<p>Faculty and industry mentors reviewed student-built full-stack applications focused on local governance, tourism, and regional journalism at the Khandwa campus.</p><p>The Khandwa News Portal project drew praise for its role-based editorial approval workflow and searchable archive.</p>',
      categoryId: categories['education']._id,
      authorId: users.author._id,
      heroImageUrl: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1200&q=80',
      tags: ['Education', 'CVRU Khandwa', 'Technology'],
      region: 'Khandwa',
      status: 'published',
      isFeatured: true,
      isBreaking: false,
      isEditorPick: true,
      publishedAt: new Date(Date.now() - 86400000),
    },
    {
      title: 'Omkareshwar & Nimar Region Prepare for Festive Pilgrim Footfall',
      slug: 'omkareshwar-nimar-region-festive-pilgrim-arrangements',
      excerpt: 'District administration coordinates traffic, ghat safety, and shuttle facilities across Khandwa and Omkareshwar.',
      summary: 'Special transport, medical camps, and Narmada ghat security arrangements have been put in place across Khandwa and Omkareshwar.',
      content: '<p>Ahead of upcoming auspicious bathing days, district officials held a joint review meeting covering railway station shuttles, parking zones, and clean drinking water stations.</p>',
      categoryId: categories['politics']._id,
      authorId: users.editor._id,
      heroImageUrl: 'https://images.unsplash.com/photo-1569163139394-de4798aa62b6?w=1200&q=80',
      tags: ['Omkareshwar', 'Nimar', 'Administration'],
      region: 'Nimar',
      status: 'published',
      isFeatured: false,
      isBreaking: true,
      isEditorPick: false,
      publishedAt: new Date(Date.now() - 2 * 86400000),
    },
    {
      title: 'Khandwa Mandi Sees Steady Demand in Cotton and Soybean Arrivals',
      slug: 'khandwa-mandi-steady-demand-cotton-soybean',
      excerpt: 'Traders report brisk morning auctions at Krishi Upaj Mandi with farmers arriving from Pandhana and Harsud.',
      summary: 'Local agricultural markets in Khandwa recorded strong arrivals and competitive rates for quality cotton and soybean lots this week.',
      content: '<p>Farmers from Pandhana, Khalwa, and Harsud brought fresh produce to the Khandwa Krishi Upaj Mandi where digital weighing and prompt billing streamlined auctions.</p>',
      categoryId: categories['business']._id,
      authorId: users.author._id,
      heroImageUrl: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=1200&q=80',
      tags: ['Khandwa Mandi', 'Agriculture', 'Business'],
      region: 'Khandwa',
      status: 'published',
      isFeatured: false,
      isBreaking: false,
      isEditorPick: true,
      publishedAt: new Date(Date.now() - 3 * 86400000),
    },
    {
      title: 'Inter-District Cricket & Athletics Cup Kicks Off at Khandwa Stadium',
      slug: 'inter-district-cricket-athletics-cup-khandwa-stadium',
      excerpt: 'Youth teams from Khandwa, Burhanpur, and Khargone compete in the week-long Nimar sports tournament.',
      summary: 'Young athletes and college cricket squads gathered in Khandwa for the annual Nimar regional championship.',
      content: '<p>Opening matches drew enthusiastic local crowds as student athletes competed across track events and T20 fixtures.</p>',
      categoryId: categories['sports']._id,
      authorId: users.author._id,
      heroImageUrl: 'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=1200&q=80',
      tags: ['Sports', 'Khandwa', 'Cricket'],
      region: 'Khandwa',
      status: 'published',
      isFeatured: false,
      isBreaking: false,
      isEditorPick: false,
      publishedAt: new Date(Date.now() - 4 * 86400000),
    },
    {
      title: 'Draft Report: Punasa Solar & Irrigation Canal Inspection Update',
      slug: 'punasa-solar-irrigation-canal-inspection-update',
      excerpt: 'Field report submitted by Khandwa journalist awaiting editor review before publication.',
      summary: 'Local engineers reviewed canal maintenance schedules near Punasa ahead of the upcoming agricultural cycle.',
      content: '<p>This story is submitted by a field journalist and sits in the Editorial Approval queue for review.</p>',
      categoryId: categories['local-news']._id,
      authorId: users.author._id,
      heroImageUrl: 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=1200&q=80',
      tags: ['Punasa', 'Infrastructure'],
      region: 'Nimar',
      status: 'pending',
      isFeatured: false,
      isBreaking: false,
      isEditorPick: false,
    },
    {
      title: 'Archive Edition: Khandwa Heritage Railway Junction Modernization Milestone',
      slug: 'archive-khandwa-heritage-railway-junction-milestone',
      excerpt: 'Historical archive report documenting passenger amenities expansion at Khandwa Junction.',
      summary: 'Archived coverage of platform upgrades and regional rail connectivity improvements at Khandwa Junction.',
      content: '<p>Khandwa Junction remains a vital rail crossroads linking central India with major western and southern routes.</p>',
      categoryId: categories['local-news']._id,
      authorId: users.editor._id,
      heroImageUrl: 'https://images.unsplash.com/photo-1474487548417-781cb71495f3?w=1200&q=80',
      tags: ['Archive', 'Railway', 'Khandwa'],
      region: 'Khandwa',
      status: 'archived',
      isFeatured: false,
      isBreaking: false,
      isEditorPick: false,
      publishedAt: new Date(Date.now() - 40 * 86400000),
    },
  ];

  for (const a of sampleArticles) {
    const doc = await Artical.findOneAndUpdate(
      { slug: a.slug },
      a,
      { upsert: true, new: true }
    );
    if (a.slug === 'khandwa-municipal-water-supply-upgrade-final-phase') {
      const existingComments = await Comment.countDocuments({ articleId: doc._id });
      if (existingComments === 0) {
        await Comment.create({
          articleId: doc._id,
          authorName: 'Ramesh Verma',
          authorEmail: 'reader@khandwanews.in',
          content: 'Great local update for Khandwa residents. Improved water pressure in Padawa area is much needed.',
          status: 'approved',
        });
      }
    }
  }

  console.log('Seed completed for Khandwa News Portal.');
  console.log('Login credentials (password for all: Khandwa@123):');
  console.log(' - Admin: admin@khandwanews.in');
  console.log(' - Editor: editor@khandwanews.in');
  console.log(' - Journalist: journalist@khandwanews.in');
  console.log(' - Reader: reader@khandwanews.in');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
