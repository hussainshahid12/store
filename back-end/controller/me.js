export const getMe = (req, res) => {
  res.json({
    user: {
      id: req.user.id || req.user._id,
      email: req.user.email,
      fullName: req.user.fullName,
      status: req.user.status,
    },
  });
};
