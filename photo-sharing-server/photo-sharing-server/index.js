const express = require("express");
const session = require("express-session");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const dbConnect = require("./db/dbConnect");
const UserRouter = require("./routes/UserRouter");
const PhotoRouter = require("./routes/PhotoRouter");
const AdminRouter = require("./routes/AdminRouter");
const User = require("./db/userModel");
const Photo = require("./db/photoModel");

dbConnect();

const app = express();

// CORS with credentials support
app.use(
  cors({
    origin: true,
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session middleware
app.use(
  session({
    secret: process.env.SESSION_SECRET || "photo-sharing-secret",
    resave: true,
    saveUninitialized: true,
    cookie: {
      secure: true, // set true if using https
      httpOnly: true,
      sameSite: "none",
      maxAge: 24 * 60 * 60 * 1000, // 1 day
    },
    proxy:true,
  })
);

// Serve static images
app.use("/images", express.static(path.join(__dirname, "images")));

// Auth middleware
const requireLogin = (req, res, next) => {
  if (!req.session.user) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  next();
};

// Public routes
app.use("/admin", AdminRouter);

// Registration: POST /user
app.post("/user", async (req, res) => {
  try {
    const {
      login_name,
      password,
      first_name,
      last_name,
      location,
      description,
      occupation,
    } = req.body;

    if (!login_name || !password || !first_name || !last_name) {
      return res
        .status(400)
        .send("login_name, password, first_name and last_name are required and must be non-empty");
    }

    const existing = await User.findOne({ login_name });
    if (existing) {
      return res.status(400).send("login_name already exists");
    }

    const newUser = new User({
      login_name,
      password,
      first_name,
      last_name,
      location: location || "",
      description: description || "",
      occupation: occupation || "",
    });

    await newUser.save();

    res.status(200).json({
      login_name: newUser.login_name,
      _id: newUser._id,
      first_name: newUser.first_name,
      last_name: newUser.last_name,
    });
  } catch (error) {
    res.status(400).send("Registration failed: " + error.message);
  }
});

// Protected routes
app.use("/api/user", requireLogin, UserRouter);
app.use("/api/photo", requireLogin, PhotoRouter);

// Comments: POST /commentsOfPhoto/:photo_id
app.post("/commentsOfPhoto/:photo_id", requireLogin, async (req, res) => {
  try {
    const { comment } = req.body;
    if (!comment || comment.trim() === "") {
      return res.status(400).send("Comment cannot be empty");
    }

    const photo = await Photo.findById(req.params.photo_id);
    if (!photo) {
      return res.status(400).send("Photo not found");
    }

    const newComment = {
      comment: comment.trim(),
      date_time: new Date(),
      user_id: req.session.user._id,
    };

    photo.comments.push(newComment);
    await photo.save();

    res.status(200).json(newComment);
  } catch (error) {
    res.status(400).send("Failed to add comment");
  }
});

// Photo upload: POST /photos/new
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "images"));
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + "-" + Math.round(Math.random() * 1e9) + path.extname(file.originalname);
    cb(null, uniqueName);
  },
});

const upload = multer({ storage });

app.post("/photos/new", requireLogin, upload.single("uploadedphoto"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).send("No file uploaded");
    }

    const newPhoto = new Photo({
      file_name: req.file.filename,
      date_time: new Date(),
      user_id: req.session.user._id,
      comments: [],
    });

    await newPhoto.save();

    res.status(200).json({
      _id: newPhoto._id,
      file_name: newPhoto.file_name,
      date_time: newPhoto.date_time,
      user_id: newPhoto.user_id,
    });
  } catch (error) {
    res.status(400).send("Failed to upload photo");
  }
});

app.get("/", (request, response) => {
  response.send({ message: "Hello from photo-sharing app API!" });
});

app.listen(8081, () => {
  console.log("server listening on port 8081");
});