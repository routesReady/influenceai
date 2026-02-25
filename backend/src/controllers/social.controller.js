import User from '../models/User.model.js';

const PLATFORM_DEFAULTS = {
  instagram: {
    bestPostingTimes: [
      { day: 'Monday',    time: '11:00 AM', score: 85 },
      { day: 'Wednesday', time: '11:00 AM', score: 90 },
      { day: 'Friday',    time: '10:00 AM', score: 88 },
      { day: 'Saturday',  time: '9:00 AM',  score: 87 },
    ],
    peakAudience: 'Evenings & weekends',
    audienceTimezone: 'UTC',
  },
  twitter: {
    bestPostingTimes: [
      { day: 'Tuesday',   time: '9:00 AM',  score: 88 },
      { day: 'Wednesday', time: '9:00 AM',  score: 90 },
      { day: 'Thursday',  time: '9:00 AM',  score: 87 },
    ],
    peakAudience: 'Weekday mornings',
    audienceTimezone: 'UTC',
  },
  facebook: {
    bestPostingTimes: [
      { day: 'Wednesday', time: '1:00 PM', score: 86 },
      { day: 'Thursday',  time: '1:00 PM', score: 85 },
      { day: 'Friday',    time: '1:00 PM', score: 84 },
    ],
    peakAudience: 'Midday weekdays',
    audienceTimezone: 'UTC',
  },
  linkedin: {
    bestPostingTimes: [
      { day: 'Tuesday',   time: '8:00 AM',  score: 90 },
      { day: 'Wednesday', time: '8:00 AM',  score: 92 },
      { day: 'Thursday',  time: '8:00 AM',  score: 88 },
    ],
    peakAudience: 'Weekday mornings',
    audienceTimezone: 'UTC',
  },
  tiktok: {
    bestPostingTimes: [
      { day: 'Tuesday',   time: '7:00 PM', score: 87 },
      { day: 'Thursday',  time: '7:00 PM', score: 89 },
      { day: 'Saturday',  time: '7:00 PM', score: 92 },
    ],
    peakAudience: 'Evenings',
    audienceTimezone: 'UTC',
  },
  pinterest: {
    bestPostingTimes: [
      { day: 'Saturday',  time: '8:00 PM',  score: 91 },
      { day: 'Sunday',    time: '8:00 PM',  score: 90 },
      { day: 'Friday',    time: '9:00 PM',  score: 86 },
    ],
    peakAudience: 'Weekends',
    audienceTimezone: 'UTC',
  },
};

// POST /api/social/connect
export const connectAccount = async (req, res, next) => {
  try {
    const { platform, username, displayName, followers, following, engagementRate, avgLikes, avgComments, audienceTimezone } = req.body;

    if (!platform || !username)
      return res.status(400).json({ success: false, message: 'Platform and username required' });

    const defaults   = PLATFORM_DEFAULTS[platform] || {};
    const accountData = {
      platform,
      username:      username.replace('@', ''),
      displayName:   displayName || username,
      profileUrl:    `https://${platform}.com/${username.replace('@', '')}`,
      followers:     parseInt(followers) || 0,
      following:     parseInt(following) || 0,
      engagementRate: parseFloat(engagementRate) || 0,
      avgLikes:      parseInt(avgLikes) || 0,
      avgComments:   parseInt(avgComments) || 0,
      audienceTimezone: audienceTimezone || 'UTC',
      bestPostingTimes: defaults.bestPostingTimes || [],
      peakAudience:  defaults.peakAudience || '',
      connected:     true,
      connectedAt:   new Date(),
    };

    const user = await User.findById(req.user._id);

    // Remove existing account for this platform if any
    user.socialAccounts = user.socialAccounts.filter(a => a.platform !== platform);
    user.socialAccounts.push(accountData);
    await user.save();

    res.json({ success: true, message: `${platform} connected successfully`, user });
  } catch (e) { next(e); }
};

// DELETE /api/social/disconnect/:platform
export const disconnectAccount = async (req, res, next) => {
  try {
    const { platform } = req.params;
    const user = await User.findById(req.user._id);
    user.socialAccounts = user.socialAccounts.filter(a => a.platform !== platform);
    await user.save();
    res.json({ success: true, message: `${platform} disconnected`, user });
  } catch (e) { next(e); }
};

// GET /api/social/accounts
export const getAccounts = async (req, res) => {
  res.json({ success: true, accounts: req.user.socialAccounts });
};

// POST /api/social/post/:imageId  — simulate posting/scheduling
export const postToSocial = async (req, res, next) => {
  try {
    const Image = (await import('../models/Image.model.js')).default;
    const { platform, caption, hashtags, scheduledAt } = req.body;

    const image = await Image.findOne({ _id: req.params.imageId, user: req.user._id });
    if (!image) return res.status(404).json({ success: false, message: 'Image not found' });

    const account = req.user.socialAccounts.find(a => a.platform === platform);
    if (!account) return res.status(400).json({ success: false, message: `${platform} not connected` });

    const postRecord = {
      platform,
      scheduledAt: scheduledAt ? new Date(scheduledAt) : new Date(),
      status:      scheduledAt ? 'pending' : 'posted',
      caption:     caption || image.analysis?.captions?.[0]?.text || '',
      hashtags:    hashtags || image.analysis?.hashtags?.map(h => h.tag) || [],
      createdAt:   new Date(),
    };

    image.scheduledPosts.push(postRecord);
    await image.save();

    res.json({
      success: true,
      message: scheduledAt
        ? `Post scheduled on ${platform} for ${new Date(scheduledAt).toLocaleString()}`
        : `Successfully posted to ${platform}`,
      post: postRecord,
    });
  } catch (e) { next(e); }
};
