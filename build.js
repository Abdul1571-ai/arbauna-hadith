const fs = require("fs");
const path = require("path");

const files = [
    "index.html",
    "style.css",
    "script.js",
    "manifest.json",
    "service-worker.js"
];

const folders = [
    "data",
    "assets"
];

const output = "www";

// Create www folder
fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output, { recursive: true });

// Copy individual files
files.forEach(file => {
    if (fs.existsSync(file)) {
        fs.copyFileSync(file, path.join(output, file));
    }
});

// Copy folders
folders.forEach(folder => {
    if (fs.existsSync(folder)) {
        fs.cpSync(folder, path.join(output, folder), {
            recursive: true
        });
    }
});

console.log("Arba'una Hadith build completed!");
