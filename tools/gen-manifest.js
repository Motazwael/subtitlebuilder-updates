#!/usr/bin/env node
// يولّد خريطة بصمات SHA-256 داخل version.json لكل ملف بـ files/optionalFiles/assets.
// المحدِّث (js/updater.js) بيتحقق من كل ملف منزّل مقابل بصمته ويرفض أي ملف ما بتطابق بصمته.
// شغّله قبل كل إصدار:  node tools/gen-manifest.js
var fs = require("fs"), crypto = require("crypto"), path = require("path");
var root = path.resolve(__dirname, "..");
var vpath = path.join(root, "version.json");
var v = JSON.parse(fs.readFileSync(vpath, "utf8"));
var list = [].concat(v.files || [], v.optionalFiles || [], v.assets || []);
var sums = {}, missing = [];
list.forEach(function (rel) {
  var f = path.join(root, rel);
  if (!fs.existsSync(f)) { missing.push(rel); return; }
  sums[rel] = crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex");
});
v.sha256 = sums;
fs.writeFileSync(vpath, JSON.stringify(v, null, 2) + "\n", "utf8");
console.log("hashed " + Object.keys(sums).length + " files; missing: " + (missing.join(", ") || "none"));
