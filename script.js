// ======================================
// ARBA'UNA HADITH APP
// JAVASCRIPT PART 1 OF 2
// ======================================

let hadithData = [];
let currentHadith = null;
let currentLanguage = "arabic";

let bookmarks = JSON.parse(
localStorage.getItem("bookmarks") || "[]"
);

let readHadith = JSON.parse(
localStorage.getItem("readHadith") || "[]"
);

// HTML ELEMENTS
const themeToggle = document.getElementById("themeToggle");
const hadithList = document.getElementById("hadithList");
const hadithReader = document.getElementById("hadithReader");
const bookmarksList = document.getElementById("bookmarksList");

// ======================================
// 1. DARK MODE
// ======================================

themeToggle.addEventListener("click", function () {

document.body.classList.toggle("dark");

const isDark = document.body.classList.contains("dark");

themeToggle.textContent = isDark ? "☀" : "☾";

localStorage.setItem("darkMode", isDark);

});

if (localStorage.getItem("darkMode") === "true") {

document.body.classList.add("dark");
themeToggle.textContent = "☀";

}

// ======================================
// 2. LOAD HADITH DATA
// ======================================

async function loadHadith() {

try {

    hadithList.innerHTML =
        "<p class='loading'>Loading Hadith...</p>";

    const response = await fetch("data/hadith.json");

    if (!response.ok) {
        throw new Error("Could not load Hadith data.");
    }

    const data = await response.json();

    hadithData = Array.isArray(data)
        ? data
        : data.hadiths;

    if (!Array.isArray(hadithData)) {
        throw new Error("Invalid Hadith data format.");
    }

    displayHadith(hadithData);
    updateProgress();

} catch (error) {

    console.error(error);

    hadithList.innerHTML = `
        <p class="loading">
            Hadith data could not be loaded.
            Please check data/hadith.json.
        </p>
    `;

}

}

// ======================================
// 3. DISPLAY HADITH COLLECTION
// ======================================

function displayHadith(list) {

hadithList.innerHTML = "";

if (list.length === 0) {

    hadithList.innerHTML =
        "<p class='loading'>No Hadith found.</p>";

    return;

}

list.forEach(function (hadith) {

    const card = document.createElement("div");

    card.className = "hadith-item";

    const number = document.createElement("div");
    number.className = "hadith-number";
    number.textContent = hadith.id;

    const info = document.createElement("div");
    info.className = "hadith-info";

    const title = document.createElement("h3");
    title.textContent = hadith.title || "Hadith " + hadith.id;

    const description = document.createElement("p");
    description.textContent = "Hadith " + hadith.id + " of 42";

    info.appendChild(title);
    info.appendChild(description);

    const arrow = document.createElement("span");
    arrow.textContent = "→";

    card.appendChild(number);
    card.appendChild(info);
    card.appendChild(arrow);

    card.addEventListener("click", function () {
        openHadith(hadith.id);
    });

    hadithList.appendChild(card);

});

}

// ======================================
// 4. OPEN INDIVIDUAL HADITH
// ======================================

function openHadith(id) {

const hadith = hadithData.find(function (item) {

    return Number(item.id) === Number(id);

});

if (!hadith) return;

currentHadith = hadith;

document.getElementById("readerNumber").textContent =
    "HADITH " + hadith.id;

document.getElementById("readerTitle").textContent =
    hadith.title || "Hadith " + hadith.id;

document.getElementById("readerReference").textContent =
    hadith.reference || "Reference unavailable.";

document.getElementById("readerExplanation").textContent =
    hadith.explanation || "Explanation coming soon.";

const lessons = document.getElementById("readerLessons");

lessons.innerHTML = "";

if (Array.isArray(hadith.lessons)) {

    hadith.lessons.forEach(function (lesson) {

        const li = document.createElement("li");
        li.textContent = lesson;

        lessons.appendChild(li);

    });

}

if (!readHadith.includes(hadith.id)) {

    readHadith.push(hadith.id);

    localStorage.setItem(
        "readHadith",
        JSON.stringify(readHadith)
    );

}

updateProgress();
updateLanguage(currentLanguage);
updateBookmarkButton();

hadithList.hidden = true;
hadithReader.hidden = false;

hadithReader.scrollIntoView({
    behavior: "smooth"
});

}

// ======================================
// 5. LANGUAGE SWITCHING
// ======================================

const languageButtons =
document.querySelectorAll(".language-btn");

languageButtons.forEach(function (button) {

button.addEventListener("click", function () {

    currentLanguage = button.dataset.language;

    languageButtons.forEach(function (btn) {
        btn.classList.remove("active");
    });

    button.classList.add("active");

    updateLanguage(currentLanguage);

});

});

function updateLanguage(language) {

if (!currentHadith) return;

const readerText =
    document.getElementById("readerText");

readerText.textContent =
    currentHadith[language] ||
    "Translation coming soon.";

if (language === "arabic") {

    readerText.dir = "rtl";
    readerText.lang = "ar";

} else if (language === "hausa") {

    readerText.dir = "ltr";
    readerText.lang = "ha";

} else {

    readerText.dir = "ltr";
    readerText.lang = "en";

}

}

// ======================================
// 6. SEARCH HADITH
// ======================================

document.getElementById("searchInput")
.addEventListener("input", function () {
    const number = searchInput.value.trim();

    if (number === "") {
        displayHadith(hadithData);
        return;
    }

    const searchNumber = Number(number);

    if (!Number.isInteger(searchNumber)) {
        displayHadith([]);
        return;
    }

    const filteredHadith = hadithData.filter(
        hadith => hadith.id === searchNumber
    );

    displayHadith(filteredHadith);
});
        

// ======================================
// ARBA'UNA HADITH APP
// JAVASCRIPT PART 2 OF 2
// ======================================

// ======================================
// 7. BOOKMARK FUNCTIONALITY
// ======================================

function updateBookmarkButton() {

if (!currentHadith) return;

const button =
    document.getElementById("bookmarkButton");

const saved = bookmarks.includes(currentHadith.id);

button.textContent = saved
    ? "♥ Remove Bookmark"
    : "♡ Add to Bookmarks";

}

document.getElementById("bookmarkButton")
.addEventListener("click", function () {

if (!currentHadith) return;

const id = currentHadith.id;

if (bookmarks.includes(id)) {

    bookmarks = bookmarks.filter(function (item) {
        return item !== id;
    });

} else {

    bookmarks.push(id);

}

localStorage.setItem(
    "bookmarks",
    JSON.stringify(bookmarks)
);

updateBookmarkButton();

});

// DISPLAY SAVED HADITH

function displayBookmarks() {

bookmarksList.innerHTML = "";

const savedHadith = hadithData.filter(function (hadith) {

    return bookmarks.includes(hadith.id);

});

if (savedHadith.length === 0) {

    bookmarksList.innerHTML =
        "<p class='loading'>You have no saved Hadith yet.</p>";

    return;

}

savedHadith.forEach(function (hadith) {

    const card = document.createElement("div");

    card.className = "hadith-item";

    const number = document.createElement("div");
    number.className = "hadith-number";
    number.textContent = hadith.id;

    const info = document.createElement("div");
    info.className = "hadith-info";

    const title = document.createElement("h3");
    title.textContent = hadith.title || "Hadith " + hadith.id;

    const description = document.createElement("p");
    description.textContent = "Saved Hadith";

    info.appendChild(title);
    info.appendChild(description);

    const arrow = document.createElement("span");
    arrow.textContent = "→";

    card.appendChild(number);
    card.appendChild(info);
    card.appendChild(arrow);

    card.addEventListener("click", function () {

        showPage("home");
        openHadith(hadith.id);

    });

    bookmarksList.appendChild(card);

});

}

// ======================================
// 8. READING PROGRESS
// ======================================

function updateProgress() {

const count = readHadith.length;

const percentage = Math.min((count / 42) * 100, 100);

document.getElementById("progressText").textContent =
    count + " / 42";

document.getElementById("progressBar").style.width =
    percentage + "%";

document.querySelector(".progress-track")
    .setAttribute("aria-valuenow", count);

}

// ======================================
// 9. PREVIOUS AND NEXT HADITH
// ======================================

document.getElementById("previousHadith")
.addEventListener("click", function () {

if (!currentHadith || currentHadith.id <= 1) return;

openHadith(currentHadith.id - 1);

});

document.getElementById("nextHadith")
.addEventListener("click", function () {

if (!currentHadith || currentHadith.id >= 42) return;

openHadith(currentHadith.id + 1);

});

// ======================================
// 10. BACK TO HADITH LIST
// ======================================

document.getElementById("backToList")
.addEventListener("click", function () {

hadithReader.hidden = true;
hadithList.hidden = false;

hadithList.scrollIntoView({
    behavior: "smooth"
});

});

// ======================================
// 11. PAGE NAVIGATION
// ======================================

function showPage(page) {

const sections = [
    "hadithSection",
    "bookmarksSection",
    "settingsSection"
];

sections.forEach(function (id) {

    document.getElementById(id).hidden = true;

});

hadithReader.hidden = true;
hadithList.hidden = false;

document.querySelectorAll(".bottom-nav a")
.forEach(function (link) {

    link.classList.remove("active");

});


if (page === "home") {

    document.getElementById("hadithSection").hidden = false;

    document.getElementById("homeNav").classList.add("active");

}

if (page === "hadith") {

    document.getElementById("hadithSection").hidden = false;

    document.getElementById("hadithNav").classList.add("active");

}

if (page === "bookmarks") {

    document.getElementById("bookmarksSection").hidden = false;

    document.getElementById("bookmarkNav").classList.add("active");

    displayBookmarks();

}

if (page === "settings") {

    document.getElementById("settingsSection").hidden = false;

    document.getElementById("settingsNav").classList.add("active");

}

}

// HOME NAVIGATION

document.getElementById("homeNav")
.addEventListener("click", function (event) {

event.preventDefault();
showPage("home");

});

// HADITH NAVIGATION

document.getElementById("hadithNav")
.addEventListener("click", function (event) {

event.preventDefault();
showPage("hadith");

});

// BOOKMARK NAVIGATION

document.getElementById("bookmarkNav")
.addEventListener("click", function (event) {

event.preventDefault();
showPage("bookmarks");

});

// SETTINGS NAVIGATION

document.getElementById("settingsNav")
.addEventListener("click", function (event) {

event.preventDefault();
showPage("settings");

});

// ======================================
// 12. START READING
// ======================================

document.getElementById("startReading")
.addEventListener("click", function () {

showPage("hadith");

document.getElementById("hadithSection")
.scrollIntoView({
    behavior: "smooth"
});

});

// ======================================
// 13. DAILY HADITH
// ======================================

document.getElementById("dailyButton")
.addEventListener("click", function () {

if (hadithData.length === 0) return;

const today = new Date();

const startOfYear = new Date(
    today.getFullYear(), 0, 0
);

const dayNumber = Math.floor(
    (today - startOfYear) / 86400000
);

const index = dayNumber % hadithData.length;

showPage("home");

openHadith(hadithData[index].id);

});

// ======================================
// 14. FONT SIZE SETTINGS
// ======================================

const fontSize = document.getElementById("fontSize");

function applyFontSize(size) {

const sizes = {

    "small": "14px",
    "medium": "17px",
    "large": "20px",
    "extra-large": "24px"

};

document.getElementById("readerText").style.fontSize =
    sizes[size] || sizes.medium;

}

const savedFontSize =
localStorage.getItem("fontSize") || "medium";

fontSize.value = savedFontSize;

applyFontSize(savedFontSize);

fontSize.addEventListener("change", function () {

localStorage.setItem("fontSize", this.value);

applyFontSize(this.value);

});

// ======================================
// 15. INITIALISE APPLICATION
// ======================================

loadHadith();

// Register service worker for offline support
if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
        navigator.serviceWorker.register("./service-worker.js")
            .then(function () {
                console.log("Offline support enabled.");
            })
            .catch(function (error) {
                console.log("Service Worker Error:", error);
            });
    });
}