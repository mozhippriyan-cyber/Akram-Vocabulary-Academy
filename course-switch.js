import { doc, getDoc } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";

const COURSE_PAGES = {
  "American English": "dashboard_american_english.html",
  "German": "dashboard_german.html",
  "Hindi": "dashboard_hindi.html",
  "Arabic": "dashboard_arabic.html"
};

const LABELS = {
  "American English": "English",
  "German": "German",
  "Hindi": "Hindi",
  "Arabic": "Arabic"
};

function courseNamesFromProfile(data) {
  if (!data) return [];
  const raw = Array.isArray(data.languages) && data.languages.length
    ? data.languages
    : (data.language ? [data.language] : []);
  const names = [];
  for (const item of raw) {
    if (typeof item !== "string") continue;
    const parts = COURSE_PAGES[item] ? [item] : item.split(",");
    for (const part of parts) {
      const name = part.trim();
      if (COURSE_PAGES[name] && !names.includes(name)) names.push(name);
    }
  }
  return names;
}

export async function mountCourseSwitch(db, uid, thisCourse) {
  const el = document.getElementById("courseSwitch");
  if (!el) return;
  const snap = await getDoc(doc(db, "users", uid));
  if (!snap.exists()) return;
  const names = courseNamesFromProfile(snap.data());
  if (names.length < 2) return;
  el.hidden = false;
  el.innerHTML = names.map((name) => {
    const current = name === thisCourse;
    const cls = current ? "course-switch-link current" : "course-switch-link";
    const currentAttr = current ? ' aria-current="page"' : "";
    return `<a class="${cls}" href="${COURSE_PAGES[name]}"${currentAttr}>${LABELS[name] || name}</a>`;
  }).join("");
}
