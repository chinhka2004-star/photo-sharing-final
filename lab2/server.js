const express = require("express");
const app = express();
const cors = require("cors");
const mongoose = require("mongoose");
const session = require("express-session");
const multer = require("multer");
const fs = require("fs");
const path = require("path");

const User = require("./db/userModel");
const Photo = require("./db/photoModel");
const SchemaInfo = require("./db/schemaInfo");

mongoose.connect("mongodb+srv://chinhka2004_db_user:pudCuMZGfTXUQ2ZF@cluster0.mcmsyuz.mongodb.net/photo-sharing?retryWrites=true&w=majority&appName=Cluster0");

app.use(cors({
  origin: "http://localhost:3000",
  credentials: true,
}));

app.use(express.json());

app.use(session({
  secret: 'photo-sharing-secret',
  resave: false,
  saveUninitialized: false,
}));

// Serve static images
app.use("/images", express.static(path.join(__dirname, "../src/images")));

// Authentication Middleware
app.use((request, response, next) => {
  if (
    request.path === "/admin/login" || 
    request.path === "/admin/logout" || 
    (request.path === "/user" && request.method === "POST")
  ) {
    return next();
  }
  if (!request.session.user_id) {
    return response.status(401).send("Unauthorized");
  }
  next();
});

// Admin Login
app.post("/admin/login", async (request, response) => {
  const { login_name, password } = request.body;
  try {
    const user = await User.findOne({ login_name, password });
    if (!user) {
      return response.status(400).send("Invalid login credentials.");
    }
    request.session.user_id = user._id;
    response.status(200).send({
      _id: user._id,
      first_name: user.first_name,
      last_name: user.last_name,
      login_name: user.login_name
    });
  } catch (err) {
    response.status(500).send(err);
  }
});

// Admin Logout
app.post("/admin/logout", (request, response) => {
  if (!request.session.user_id) {
    return response.status(400).send("User is not logged in.");
  }
  request.session.destroy(err => {
    if (err) return response.status(500).send("Error logging out.");
    response.status(200).send("Logged out successfully.");
  });
});

// Register User
app.post("/user", async (request, response) => {
  const { login_name, password, first_name, last_name, location, description, occupation } = request.body;
  if (!login_name || !password || !first_name || !last_name) {
    return response.status(400).send("Missing required fields.");
  }
  try {
    const existing = await User.findOne({ login_name });
    if (existing) {
      return response.status(400).send("Login name already exists.");
    }
    const newUser = await User.create({
      login_name, password, first_name, last_name, location, description, occupation
    });
    response.status(200).send({
      login_name: newUser.login_name,
      _id: newUser._id
    });
  } catch (err) {
    response.status(500).send(err);
  }
});

app.get("/test/info", async (request, response) => {
  try {
    const info = await SchemaInfo.findOne({});
    response.status(200).send(info);
  } catch (err) {
    response.status(500).send(err);
  }
});

app.get("/user/list", async (request, response) => {
  try {
    const users = await User.find({}, "_id first_name last_name");
    const userListWithCounts = await Promise.all(users.map(async (u) => {
      const photoCount = await Photo.countDocuments({ user_id: u._id });
      const photos = await Photo.find({ "comments.user_id": u._id });
      let commentCount = 0;
      photos.forEach(p => {
        p.comments.forEach(c => {
          if (c.user_id.toString() === u._id.toString()) commentCount++;
        });
      });
      return { _id: u._id, first_name: u.first_name, last_name: u.last_name, photoCount, commentCount };
    }));
    response.status(200).send(userListWithCounts);
  } catch (err) {
    response.status(500).send(err);
  }
});

app.get("/user/:id", async (request, response) => {
  try {
    const id = request.params.id;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return response.status(400).send("Invalid User ID");
    }
    const user = await User.findById(id, "_id first_name last_name location description occupation");
    if (!user) return response.status(400).send("Not found");
    response.status(200).send(user);
  } catch (err) {
    response.status(500).send(err);
  }
});

app.get("/photosOfUser/:id", async (request, response) => {
  try {
    const id = request.params.id;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return response.status(400).send("Invalid User ID");
    }
    const photos = await Photo.find({ user_id: id }, "_id user_id comments file_name date_time")
      .populate("comments.user_id", "_id first_name last_name");

    if (!photos || photos.length === 0) return response.status(400).send("Not found");
    
    const formattedPhotos = photos.map(photo => {
      const p = photo.toObject();
      p.comments = p.comments.map(c => ({
        _id: c._id, comment: c.comment, date_time: c.date_time, user: c.user_id
      }));
      return p;
    });
    response.status(200).send(formattedPhotos);
  } catch (err) {
    response.status(500).send(err);
  }
});

app.get("/commentsOfUser/:id", async (request, response) => {
  try {
    const id = request.params.id;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return response.status(400).send("Invalid User ID");
    }
    const photos = await Photo.find({ "comments.user_id": id })
      .populate("user_id", "_id first_name last_name");
      
    let userComments = [];
    photos.forEach(photo => {
      photo.comments.forEach(comment => {
        if (comment.user_id.toString() === id) {
          userComments.push({
            _id: comment._id, comment: comment.comment, date_time: comment.date_time,
            photo_id: photo._id, photo_file_name: photo.file_name, photo_owner: photo.user_id
          });
        }
      });
    });
    response.status(200).send(userComments);
  } catch (err) {
    response.status(500).send(err);
  }
});

// Post Comment
app.post("/commentsOfPhoto/:photo_id", async (request, response) => {
  const photo_id = request.params.photo_id;
  const { comment } = request.body;
  if (!comment || comment.trim() === "") {
    return response.status(400).send("Comment cannot be empty");
  }
  try {
    const photo = await Photo.findById(photo_id);
    if (!photo) return response.status(400).send("Photo not found");
    
    photo.comments.push({
      comment: comment,
      user_id: request.session.user_id,
      date_time: new Date()
    });
    await photo.save();
    response.status(200).send();
  } catch (err) {
    response.status(500).send(err);
  }
});

// Photo Upload
const processFormBody = multer({ storage: multer.memoryStorage() }).single("uploadedphoto");

app.post("/photos/new", processFormBody, async (request, response) => {
  if (!request.file) {
    return response.status(400).send("No file provided");
  }
  try {
    const timestamp = new Date().valueOf();
    const filename = "U" + String(timestamp) + request.file.originalname;
    
    // Check if the image directory exists
    const dir = path.join(__dirname, "../src/images");
    if (!fs.existsSync(dir)){
        fs.mkdirSync(dir, { recursive: true });
    }

    fs.writeFile(path.join(dir, filename), request.file.buffer, async function (err) {
      if (err) return response.status(500).send(err);
      
      const newPhoto = await Photo.create({
        file_name: filename,
        date_time: new Date(),
        user_id: request.session.user_id,
        comments: []
      });
      response.status(200).send();
    });
  } catch (err) {
    response.status(500).send(err);
  }
});

const server = app.listen(8081, function () {
  const address = server.address();
  const port = address ? address.port : 8081;
  console.log("Listening at http://localhost:" + port + " exporting the directory " + __dirname);
});
