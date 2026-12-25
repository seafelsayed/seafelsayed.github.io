"use strict";
const projects = Array.isArray(window.PORTFOLIO?.projects) ? window.PORTFOLIO?.projects : [];
const grid = document.getElementById("project-grid");
const filters = document.getElementById("project-filters");
const count = document.getElementById("project-count");
const dialog = document.getElementById("project-dialog");
const content = document.getElementById("dialog-content");
let category = "All";
let activeProjectButton = null;

function node(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}
function safeExternal(url) {
  try { const u = new URL(url); return ["http:", "https:"].includes(u.protocol) ? u.href : ""; } catch { return ""; }
}
function safeImage(path) {
  return window.PortfolioUtils.safeImage(path);
}
function externalLink(label, url, className = "project-link") {
  const safe = safeExternal(url);
  if (!safe) return null;
  const a = node("a", className, label + " ↗");
  a.href = safe;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  return a;
}
function createArtwork(project) {
  const wrapper = node("div", "project-art " + (project.visual === "analytics" ? "art-analytics" : project.visual === "code" ? "art-code" : "art-plain"));
  const imagePath = safeImage(project.image);
  if (imagePath) {
    const img = node("img", "project-image"); img.src = imagePath; img.alt = project.title + " screenshot"; img.loading = "lazy";
    wrapper.append(img);
    img.addEventListener("error", () => { img.remove(); makeConcept(); }, {once: true});
  } else { makeConcept(); }
  function makeConcept() {
    if (project.visual === "analytics") {
      const concept = node("div", "analytic-concept");
      concept.append(node("p", "art-caption", "Project scope"));
      ["Sales performance", "Profitability", "Inventory"].forEach((name, i) => {
        const row = node("div", "analytics-row"); row.append(node("span", "analytic-symbol", ["↗","$","▦"][i]), node("span","",name)); concept.append(row);
      });
      wrapper.append(concept);
    } else if (project.visual === "code") {
      const concept = node("div","git-concept");
      const head = node("div","git-top"); head.append(node("span","", "Git workflow"), node("span","git-circle","✓"));
      const line = node("div","workflow-line");
      ["Plan","Build","Track"].forEach((name, i) => { if(i) line.append(node("span","flow-arrow","→")); line.append(node("span","workflow-step",name)); });
      const foot = node("div", "git-foot", "Version control · Issue tracking");
      concept.append(head,line,foot); wrapper.append(concept);
    } else {
      const concept = node("div","plain-concept");
      concept.append(node("p","art-caption",project.category || "Project"),node("h3","",project.title || "Project"));
      wrapper.append(concept);
    }
  }
  return wrapper;
}
function toolTags(list) {
  const tags = node("ul", "tags");
  for (const tool of Array.isArray(list) ? list : []) tags.append(node("li", "", tool));
  return tags;
}
function render() {
  filters.replaceChildren();
  const categories = ["All", ...new Set(projects.map(p => p.category).filter(Boolean))];
  for (const item of categories) {
    const button = node("button","filter", item); button.type = "button";
    button.setAttribute("aria-pressed", String(category === item));
    button.onclick = () => { category = item; render(); const active = [...filters.children].find(b => b.textContent === item); active?.focus(); };
    filters.append(button);
  }
  const shown = projects.filter(p => category === "All" || p.category === category);
  count.textContent = shown.length + (shown.length === 1 ? " project" : " projects");
  grid.replaceChildren();
  if (!shown.length) grid.append(node("p","", "No projects in this category yet."));
  for (const project of shown) {
    const article = node("article","project-card");
    article.append(createArtwork(project));
    const body = node("div","project-body");
    const meta = node("div","project-meta");
    meta.append(node("span","", project.category), node("span", "status " + (project.status === "Planned" ? "status-planned" : ""), project.status));
    body.append(meta, node("h3","",project.title),node("p","project-description",project.description),toolTags(project.tools));
    const actions = node("div","project-actions");
    const more = node("button","detail-button",project.status === "Planned" ? "Project plan" : "Project details");
    more.type = "button";
    more.append(node("span",""," ↗"));
    more.onclick = () => { activeProjectButton = more; showProject(project); };
    actions.append(more);
    const link = externalLink(project.urlLabel || "View project",project.url);
    if(link) actions.append(link);
    body.append(actions);
    article.append(body); grid.append(article);
  }
}
function showProject(project) {
  document.getElementById("dialog-category").textContent = project.category + " · " + project.status;
  content.replaceChildren();
  const title = node("h2","",project.title); title.id = "dialog-title";
  content.append(title,node("p","dialog-description",project.description));
  if (safeImage(project.image)) {
    const image = node("img","dialog-image"); image.src = safeImage(project.image); image.alt = project.title + " screenshot"; image.onerror = () => image.remove(); content.append(image);
  }
  for (const [heading,value] of [["The challenge",project.challenge],["My contribution",project.contribution],["Outcome",project.result]]) {
    if (!value) continue;
    const section=node("section","dialog-section");section.append(node("h3","",heading),node("p","",value));content.append(section);
  }
  content.append(toolTags(project.tools));
  const actions=node("div","hero-actions");
  const repo=externalLink(project.urlLabel || "View project",project.url,"button primary");
  const demo=externalLink("Live demo",project.demo,"button outline");
  if(repo) actions.append(repo); if(demo) actions.append(demo);
  content.append(actions);
  if (typeof dialog.showModal === "function") dialog.showModal(); else dialog.setAttribute("open","");
}
dialog.addEventListener("close", () => activeProjectButton?.focus());
dialog.addEventListener("click", event => { if(event.target===dialog) dialog.close(); });
render();

const menu=document.querySelector(".menu"), nav=document.getElementById("nav");
function toggleMenu(open) { nav.classList.toggle("open",open); menu.setAttribute("aria-expanded",String(open)); menu.querySelector("span").textContent=open?"−":"+"; }
menu.addEventListener("click",()=>toggleMenu(menu.getAttribute("aria-expanded")!=="true"));
nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>toggleMenu(false)));
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&menu.getAttribute("aria-expanded")==="true"){toggleMenu(false);menu.focus();}});

const progress=document.querySelector(".progress");
function updateProgress(){ const max=document.documentElement.scrollHeight-innerHeight; progress.style.width=(max>0 ? Math.min(100,Math.max(0,scrollY/max*100)) : 0)+"%"; }
window.addEventListener("scroll",updateProgress,{passive:true});window.addEventListener("resize",updateProgress);updateProgress();

document.getElementById("copy-email")?.addEventListener("click",async()=>{
 const email=window.PORTFOLIO?.contact?.email || "", status=document.getElementById("copy-status");
 try {
   if (!navigator.clipboard) throw new Error("Clipboard unavailable");
   await navigator.clipboard.writeText(email);
   status.textContent="Email copied.";
 } catch { status.textContent="Email: "+email; }
});

// Subtle timeline entrances and current-section navigation.
if ("IntersectionObserver" in window) {
  const timelineObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("timeline-arrival");
        timelineObserver.unobserve(entry.target);
      }
    });
  }, {threshold: 0.15});
  document.querySelectorAll(".experience-grid .experience-card").forEach(card => timelineObserver.observe(card));
  const navObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      nav.querySelectorAll("a").forEach(anchor => {
        if (anchor.getAttribute("href") === "#" + entry.target.id) anchor.setAttribute("aria-current","location");
        else anchor.removeAttribute("aria-current");
      });
    });
  }, {rootMargin:"-15% 0px -65% 0px"});
  document.querySelectorAll("main section[id]").forEach(section => {
    if (!section.hidden) navObserver.observe(section);
  });
}
