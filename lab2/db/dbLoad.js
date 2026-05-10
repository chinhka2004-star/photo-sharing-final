const mongoose = require("mongoose");
const User = require("./userModel");
const Photo = require("./photoModel");
const SchemaInfo = require("./schemaInfo");
const models = require("./models");

mongoose.connect("mongodb+srv://chinhka2004_db_user:pudCuMZGfTXUQ2ZF@cluster0.mcmsyuz.mongodb.net/photo-sharing?retryWrites=true&w=majority&appName=Cluster0");

async function loadData() {
  try {
    await User.deleteMany({});
    await Photo.deleteMany({});
    await SchemaInfo.deleteMany({});

    const users = models.userListModel();
    for (let u of users) {
      await User.create({
        _id: u._id,
        first_name: u.first_name,
        last_name: u.last_name,
        location: u.location,
        description: u.description,
        occupation: u.occupation,
        login_name: u.last_name.toLowerCase(),
        password: "weak",
      });
      console.log(`User ${u.first_name} ${u.last_name} loaded`);
    }

    for (let u of users) {
      const photos = models.photoOfUserModel(u._id);
      for (let p of photos) {
        await Photo.create({
          _id: p._id,
          date_time: p.date_time,
          file_name: p.file_name,
          user_id: p.user_id,
          comments: p.comments
            ? p.comments.map((c) => ({
                _id: c._id,
                comment: c.comment,
                date_time: c.date_time,
                user_id: c.user._id,
              }))
            : [],
        });
        console.log(`Photo ${p.file_name} loaded`);
      }
    }

    await SchemaInfo.create({
      version: "1.0",
      load_date_time: new Date(),
    });

    console.log("Database successfully populated.");
  } catch (err) {
    console.error("Error loading data:", err);
  } finally {
    mongoose.disconnect();
  }
}

loadData();
