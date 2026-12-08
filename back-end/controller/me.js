export const getMe = (req, res) => {
  res.json({
    user: {
      id: req.user.id || req.user._id,
      email: req.user.email,
      fullName: req.user.fullName,
      mobileNumber: req.user.mobileNumber,
      status: req.user.status,
    },
  });
};
