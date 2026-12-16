const multer = require("multer");
const path = require("path");

//disk storage
const crypto = require('crypto')

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, path.join(__dirname, '..', 'public', 'images', 'uploads'))
    },
    filename: function (req, file, cb) {
        crypto.randomBytes(16, function (err, name) {
            const fn = name.toString("hex") + path.extname(file.originalname);
            if (err) return cb(err)
            cb(null, fn)
        })
    }
})





//export upload variable
const upload = multer({ storage: storage })

module.exports=upload;
