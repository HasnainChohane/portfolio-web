// Small JSON store. Writes are atomic to reduce the risk of partially written files.
const fs = require("fs");
const path = require("path");
const defaults = require("./content");
const DIR = path.resolve(process.env.DATA_DIR || path.join(__dirname, "data"));
fs.mkdirSync(DIR, { recursive: true });

function read(name, fallback) {
  try {
    return JSON.parse(fs.readFileSync(path.join(DIR, name), "utf8"));
  } catch (err) {
    if (err.code === "ENOENT") return fallback;
    console.error(`Could not read ${name}:`, err.message);
    throw new Error(`Stored data file "${name}" is invalid. Back it up and repair it before continuing.`);
  }
}
function write(name, value) {
  const file = path.join(DIR, name);
  const temp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(temp, JSON.stringify(value, null, 2), { mode: 0o600 });
  fs.renameSync(temp, file);
}
module.exports = {
  directory: DIR,
  getContent: () => read("content.json", defaults),
  saveContent: (value) => write("content.json", value),
  getMessages: () => read("messages.json", []),
  saveMessages: (value) => write("messages.json", value.slice(0, 500))
};