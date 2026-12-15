const express = require("express");
const User = require("../db/userModel");
const Photo = require("../db/photoModel");
const router = express.Router();

router.get("/list", async (req, res) => {
  try {
    const users = await User.find({}, "_id first_name last_name").lean();

   
    const usersWithCount = await Promise.all(
      users.map(async (user) => {
        const photoCount = await Photo.countDocuments({ user_id: user._id });
        const commentCount = await Photo.countDocuments({
          "comments.user_id": user._id,
        });

        return {
          ...user,
          photoCount,
          commentCount,
        };
      })
    );

    res.status(200).json(usersWithCount);
  } catch (error) {
    res.status(500).json({ message: "Error fetching user list" });
  }
});

router.get("/:id/comments", async (req, res) => {
  try {
    const userId = req.params.id;
    const user = await User.findById(userId);
    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    const photos = await Photo.find({ "comments.user_id": userId }).lean();

    const comments = [];
    photos.forEach((photo) => {
      photo.comments.forEach((comment) => {
        if (comment.user_id.toString() === userId) {
          comments.push({
            _id: comment._id,
            comment: comment.comment,
            date_time: comment.date_time,
            photo: {
              _id: photo._id,
              file_name: photo.file_name,
              user_id: photo.user_id,
            },
          });
        }
      });
    });

    // Sắp xếp theo thời gian mới nhất
    comments.sort((a, b) => new Date(b.date_time) - new Date(a.date_time));

    res.status(200).json(comments);
  } catch (error) {
    res.status(400).json({ message: "Invalid user id" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select("_id first_name last_name location description occupation")
      .lean();

    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    res.status(200).json(user);
  } catch (error) {
    res.status(400).json({ message: "Invalid user id" });
  }
});

module.exports = router;