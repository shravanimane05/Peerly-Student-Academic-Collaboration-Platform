import { notifications } from '../data/mockData.js';

export const getNotifications = async (req, res) => {
  try {
    const userNotifs = notifications.filter(n => n.recipient === req.user._id);
    res.send(userNotifs.sort((a, b) => b.createdAt - a.createdAt).slice(0, 20));
  } catch (e) {
    res.status(500).send();
  }
};

export const markAsRead = async (req, res) => {
  try {
    const notification = notifications.find(n => n._id === req.params.id && n.recipient === req.user._id);
    if (!notification) return res.status(404).send();
    notification.read = true;
    res.send(notification);
  } catch (e) {
    res.status(400).send(e);
  }
};
