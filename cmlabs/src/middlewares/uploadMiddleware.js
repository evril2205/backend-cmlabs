const multer = require("multer");
const path = require("path");
const fs = require("fs");

const profileDir = "./public/uploads/profile";
const coverDir = "./public/uploads/cover";

if (!fs.existsSync(profileDir)) fs.mkdirSync(profileDir, { recursive: true });
if (!fs.existsSync(coverDir)) fs.mkdirSync(coverDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.fieldname === "coverPicture") {
      cb(null, coverDir);
    } else {
      cb(null, profileDir);
    }
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const prefix =
      file.fieldname === "coverPicture" ? "cover" : "profile";

    cb(
      null,
      `${prefix}-${req.user.id}-${unique}${path.extname(
        file.originalname
      )}`
    );
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 3 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png/;
    const ext = allowed.test(
      path.extname(file.originalname).toLowerCase()
    );
    if (!ext) return cb(new Error("Hanya JPG / PNG"));
    cb(null, true);
  },
});

module.exports = upload;
