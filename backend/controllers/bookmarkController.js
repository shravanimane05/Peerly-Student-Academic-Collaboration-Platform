const User = require('../models/User');

const toggleBookmark = async (req, res) => {
  try {
    const { id: itemId } = req.params;
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const exists = user.bookmarks.some((b) => b.toString() === itemId);

    await User.findByIdAndUpdate(
      req.user.id,
      exists ? { $pull: { bookmarks: itemId } } : { $addToSet: { bookmarks: itemId } }
    );

    console.log(`[BOOKMARK] ${exists ? 'Removed' : 'Added'} item ${itemId} for user ${req.user.id}`);
    res.json({ message: exists ? 'Bookmark removed' : 'Bookmark added', bookmarked: !exists });
  } catch (err) {
    console.error('[BOOKMARK TOGGLE ERROR]', err.message);
    res.status(500).json({ message: 'Failed to toggle bookmark', error: err.message });
  }
};

const getBookmarks = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .populate({ path: 'bookmarks', populate: { path: 'user', select: 'name' } });
    if (!user) return res.status(404).json({ message: 'User not found' });

    const unique = [...new Map(user.bookmarks.map(b => [b._id.toString(), b])).values()];
    res.json(unique);
  } catch (err) {
    console.error('[GET BOOKMARKS ERROR]', err.message);
    res.status(500).json({ message: 'Failed to fetch bookmarks', error: err.message });
  }
};

module.exports = { toggleBookmark, getBookmarks };
