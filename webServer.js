const express = require("express");
const app = express();
const cors = require("cors");
const models = require("./webServerModels.js");

app.use(cors());

// Phục vụ các file ảnh tĩnh từ thư mục src/images
app.use("/images", express.static(__dirname + "/src/images"));

app.get("/test/info", function (request, response) {
  response.status(200).send(models.schemaInfo());
});

app.get("/user/list", function (request, response) {
  response.status(200).send(models.userListModel());
});

app.get("/user/:id", function (request, response) {
  const id = request.params.id;
  const user = models.userModel(id);
  if (!user) {
    console.log("User with _id:" + id + " not found.");
    response.status(400).send("Not found");
    return;
  }
  response.status(200).send(user);
});

app.get("/photosOfUser/:id", function (request, response) {
  const id = request.params.id;
  const photos = models.photoOfUserModel(id);
  if (!photos || photos.length === 0) {
    console.log("Photos for user with _id:" + id + " not found.");
    response.status(400).send("Not found");
    return;
  }
  response.status(200).send(photos);
});

const server = app.listen(8081, function () {
  const address = server.address();
  const port = address ? address.port : 8081;
  console.log("Listening at http://localhost:" + port + " exporting the directory " + __dirname);
});
