const HOUR = 60 * 60 * 1000;

// Allows each signed-in user `max` requests per hour. Counts reset if the server restarts.
export const rateLimit = (max, action) => {
  const users = new Map();

  return (req, res, next) => {
    const now = Date.now();
    const recent = (users.get(req.userId) || []).filter((time) => now - time < HOUR);

    if (recent.length >= max) {
      const minutes = Math.ceil((HOUR - (now - recent[0])) / 60000);
      return res.status(429).json({
        success: false,
        message: `You have reached the limit of ${max} ${action} per hour. Try again in ${minutes} minutes.`,
      });
    }

    users.set(req.userId, [...recent, now]);
    next();
  };
};