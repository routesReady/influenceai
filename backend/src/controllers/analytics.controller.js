import Image from '../models/Image.model.js';

export const getOverview = async (req, res, next) => {
  try {
    const uid = req.user._id;
    const [total, completed, saved] = await Promise.all([
      Image.countDocuments({ user: uid }),
      Image.countDocuments({ user: uid, status: 'completed' }),
      Image.countDocuments({ user: uid, isSaved: true }),
    ]);
    const scoreAgg = await Image.aggregate([
      { $match: { user: uid, status: 'completed' } },
      { $group: { _id: null, avg: { $avg: '$analysis.viralScore' } } },
    ]);
    const avgViralScore = parseFloat((scoreAgg[0]?.avg || 0).toFixed(1));

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const daily = await Image.aggregate([
      { $match: { user: uid, createdAt: { $gte: sevenDaysAgo } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 }, avgScore: { $avg: '$analysis.viralScore' } } },
      { $sort: { _id: 1 } },
    ]);

    const weeklyData = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const found = daily.find(x => x._id === key);
      weeklyData.push({ date: key, label: d.toLocaleDateString('en-US', { weekday: 'short' }), count: found?.count || 0, score: Math.round(found?.avgScore || 0) });
    }

    const hashtagAgg = await Image.aggregate([
      { $match: { user: uid, status: 'completed' } },
      { $unwind: '$analysis.hashtags' },
      { $group: { _id: '$analysis.hashtags.tag', count: { $sum: 1 }, posts: { $first: '$analysis.hashtags.estimatedPosts' } } },
      { $sort: { count: -1 } }, { $limit: 5 },
    ]);

    const recentImages = await Image.find({ user: uid, status: 'completed' })
      .sort({ createdAt: -1 }).limit(5)
      .select('url analysis.viralScore analysis.scene createdAt originalName');

    res.json({ success: true, data: { totals: { total, completed, saved, avgViralScore }, weeklyData, topHashtags: hashtagAgg, recentImages } });
  } catch (e) { next(e); }
};
