import Notification from "../models/Notification.js";

export const getMyNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: notifications.length,
      data: notifications,
    });
  } catch (error) {
    next(error);
  }
};

export const markAsRead = async (req, res, next) => {
  try {
    const notification = await Notification.findById(req.params.id);

    if (!notification) {
      res.status(404);
      throw new Error("Notification not found");
    }

    if (notification.user.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error("Not allowed");
    }

    notification.isRead = true;
    await notification.save();

    res.json({
      success: true,
      message: "Marked as read",
      data: notification,
    });
  } catch (error) {
    next(error);
  }
};
