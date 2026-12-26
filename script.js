const sampleJobs = [
  {id:1,title:"Frontend Developer Intern",company:"PixelWorks",location:"Chennai",type:"Internship",salary:"₹15,000/month",skills:"HTML, CSS, JavaScript"},
  {id:2,title:"Python Developer",company:"DataNest",location:"Bengaluru",type:"Full-time",salary:"₹6 LPA",skills:"Python, FastAPI, SQL"},
  {id:3,title:"Data Analyst Intern",company:"InsightLab",location:"Remote",type:"Internship",salary:"₹10,000/month",skills:"Excel, SQL, Python"},
  {id:4,title:"Full Stack Developer",company:"CloudKite",location:"Coimbatore",type:"Full-time",salary:"₹5 LPA",skills:"React, Node.js, MongoDB"},
  {id:5,title:"UI Designer",company:"Studio Leaf",location:"Remote",type:"Part-time",salary:"₹20,000/month",skills:"Figma, CSS"}
];

const $ = id => document.getElementById(id);
const load = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
};
const store = (key, value) => localStorage.setItem(key, JSON.stringify(value));

let posted = load("posted", []);
let saved = load("saved", []);
let applied = load("applied", []);
let applyingId = null;

const allJobs = () => [...posted, ...sampleJobs];
const escapeHtml = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

function fillLocations() {
  const current = $("location").value;
  const places = [...new Set(allJobs().map(j => j.location))].sort();
  $("location").innerHTML = '<option value="">All locations</option>' +
    places.map(p => `<option>${escapeHtml(p)}</option>`).join("");
  $("location").value = current;
}

function render() {
  const q = $("search").value.trim().toLowerCase();
  const list = allJobs().filter(j =>
    `${j.title} ${j.company} ${j.skills}`.toLowerCase().includes(q) &&
    (!$("type").value || j.type === $("type").value) &&
    (!$("location").value || j.location === $("location").value) &&
    (!$("savedOnly").checked || saved.includes(j.id))
  );
  $("count").textContent = list.length
    ? `${list.length} job(s) found`
    : "No jobs match. Try clearing a filter.";
  $("jobs").innerHTML = list.map(j => `
    <li>
      <div>
        <h3>${escapeHtml(j.title)}</h3>
        <p>${escapeHtml(j.company)}, ${escapeHtml(j.location)} (${escapeHtml(j.type)})</p>
        <p>${escapeHtml(j.salary)}</p>
        ${String(j.skills).split(",").map(s => `<span class="tag">${escapeHtml(s.trim())}</span>`).join("")}
      </div>
      <div class="actions">
        <button class="plain" data-save="${j.id}">${saved.includes(j.id) ? "Saved" : "Save"}</button>
        <button data-apply="${j.id}" ${applied.includes(j.id) ? "disabled" : ""}>${applied.includes(j.id) ? "Applied" : "Apply"}</button>
      </div>
    </li>`).join("");
}

["search", "type", "location", "savedOnly"].forEach(id => $(id).addEventListener("input", render));

$("jobs").addEventListener("click", e => {
  const { save, apply } = e.target.dataset;
  if (save) {
    const id = Number(save);
    saved = saved.includes(id) ? saved.filter(x => x !== id) : [...saved, id];
    store("saved", saved);
    render();
  }
  if (apply) {
    applyingId = Number(apply);
    $("applyTitle").textContent = "Apply: " + allJobs().find(j => j.id === applyingId).title;
    $("applyDialog").showModal();
  }
});

$("applyForm").addEventListener("submit", e => {
  applied.push(applyingId);
  store("applied", applied);
  e.target.reset();
  render();
  alert("Application saved. This demo does not send it to an employer.");
});

$("postBtn").addEventListener("click", () => $("postDialog").showModal());

$("postForm").addEventListener("submit", e => {
  posted.unshift({ id: Date.now(), ...Object.fromEntries(new FormData(e.target)) });
  store("posted", posted);
  e.target.reset();
  fillLocations();
  render();
});

document.querySelectorAll(".close").forEach(b =>
  b.addEventListener("click", () => b.closest("dialog").close()));

fillLocations();
render();

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  $("themeBtn").textContent = theme === "dark" ? "Light mode" : "Dark mode";
  store("theme", theme);
}
$("themeBtn").addEventListener("click", () =>
  setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"));
setTheme(load("theme", "light"));
