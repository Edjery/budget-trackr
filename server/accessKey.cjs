const crypto = require("crypto");

function generateAccessKey() {
    return crypto.randomBytes(24).toString("base64url");
}

function hashKey(key) {
    return crypto.createHash("sha256").update(key).digest("hex");
}

module.exports = { generateAccessKey, hashKey };
