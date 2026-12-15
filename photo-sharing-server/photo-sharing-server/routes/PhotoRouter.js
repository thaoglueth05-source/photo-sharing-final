const express = require("express");
const Photo = require("../db/photoModel");
const User = require("../db/userModel");
const router = express.Router();

// GET /api/photo/photosOfUser/:id
router.get("/photosOfUser/:id", async (req, res) => {
  try {
    const userId = req.params.id;

    // Kiểm tra user có tồn tại không
    const user = await User.findById(userId);
    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    // Lấy tất cả ảnh của user
    const photos = await Photo.find({ user_id: userId }).lean();

    // Enrich comments với thông tin user
    const enrichedPhotos = await Promise.all(
      photos.map(async (photo) => {
        const enrichedComments = await Promise.all(
          (photo.comments || []).map(async (comment) => {
            const commentUser = await User.findById(comment.user_id)
              .select("_id first_name last_name")
              .lean();

            return {
              _id: comment._id,
              comment: comment.comment,
              date_time: comment.date_time,
              user: commentUser || {
                _id: comment.user_id,
                first_name: "Unknown",
                last_name: "",
              },
            };
          })
        );

        return {
          _id: photo._id,
          user_id: photo.user_id,
          file_name: photo.file_name,
          date_time: photo.date_time,
          comments: enrichedComments,
        };
      })
    );

    res.status(200).json(enrichedPhotos);
  } catch (error) {
    res.status(400).json({ message: "Invalid user id or error fetching photos" });
  }
});

module.exports = router;