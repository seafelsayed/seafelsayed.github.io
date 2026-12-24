"use strict";
(() => {
const data = window.PORTFOLIO || {};
const p = data.profile || {}, a = data.appearance || {}, contact = data.contact || {};
const array = x => Array.isArray(x) ? x : [];
const el = (tag,cls,text) => {const n=document.createElement(tag); if(cls)n.className=cls;if(text!==undefined)n.textContent=String(text);return n;};
const id = x => document.getElementById(x);
const safeURL = x => {try{const u=new URL(x);return ["https:","http:"].includes(u.protocol)?u.href:"";}catch{return "";}};
const safeImage = x => typeof x==="string" && ((/^assets\/[a-zA-Z0-9_./ -]+\.(png|jpe?g|webp|gif|avif)$/i.test(x)&&!x.includes("..")) || /^data:image\/(png|jpeg|webp|gif|avif);base64,[a-zA-Z0-9+/=]+$/i.test(x)) ? x : "";
const safeEmail = x => typeof x==="string" && /^[^\s@<>?#]+@[^\s@<>?#]+\.[^\s@<>?#]+$/.test(x) ? x : "";
const safePDF = x => {
 if(typeof x!=="string")return "";
 if(/^assets\/[a-zA-Z0-9_./ -]+\.pdf$/i.test(x)&&!x.includes(".."))return x;
 if(/^data:application\/pdf;base64,[a-zA-Z0-9+/=]+$/i.test(x)){try{const bytes=Uint8Array.from(atob(x.split(",")[1]),c=>c.charCodeAt(0));return URL.createObjectURL(new Blob([bytes],{type:"application/pdf"}));}catch{return "";}}
 return "";
};
window.PortfolioUtils={safeImage,safeURL,safePDF,safeEmail};
const resumeURL=safePDF(data.resume?.src);
const fileName=(data.resume?.name || "Resume.pdf").replace(/[^a-zA-Z0-9._ -]/g,"_");
const email=safeEmail(contact.email);
function link(label,href,cls,opts={}){if(!href)return null;const n=el("a",cls,label);n.href=href;if(opts.download)n.download=opts.download;else if(opts.external){n.target="_blank";n.rel="noopener noreferrer";}return n;}
function append(parent,...nodes){for(const n of nodes)if(n)parent.append(n);return parent;}
function addLink(parent,label,url,cls,opts){return append(parent,link(label,url,cls,opts));}
const external=(label,url,cls)=>link(label,safeURL(url),cls,{external:true});
function resume(label,cls,download=false){return link(label,resumeURL,cls,download?{download:fileName}:{external:true});}
function heading(label,title,extra){const x=el("div","section-title");const group=el("div");append(group,el("p","section-label",label),el("h2","",title));append(x,group,extra);return x;}
const show={work:a.showProjects!==false,experience:a.showExperience!==false,about:a.showAbout!==false,certifications:a.showCertifications!==false && array(data.certifications).length>0,contact:a.showContact!==false};
const sections=[["work","Projects"],["experience","Experience"],["about","About"],["certifications","Certifications"],["contact","Contact"]];
const custom=array(data.customSections).filter(x=>x.visible!==false && x.title);
for(const [key] of sections)id(key).hidden=!show[key];

function luminance(rgb){return rgb.map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);}
function color(hex, fallback){return typeof hex==="string"&&/^#[0-9a-f]{6}$/i.test(hex)?hex:fallback;}
function rgb(hex){return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));}
function blend(hex,other,f){return "#"+rgb(hex).map((v,i)=>Math.round(v*(1-f)+other[i]*f).toString(16).padStart(2,"0")).join("");}
function readable(hex){let c=hex;while(luminance(rgb(c))>.183)c=blend(c,[0,0,0],.12);return c;}
const root=document.documentElement;
const navy=readable(color(a.navy,"#101f41")), blue=readable(color(a.accent,"#3866ab"));
root.style.setProperty("--navy",navy);root.style.setProperty("--navy-deep",blend(navy,[0,0,0],.36));root.style.setProperty("--blue",blue);root.style.setProperty("--sky",blend(blue,[255,255,255],.68));root.style.setProperty("--ice",blend(blue,[255,255,255],.91));
root.style.fontSize=Math.max(90,Math.min(120,Number(a.textSize)||100))+"%";
if(a.font==="serif")root.style.setProperty("--font","Georgia, 'Times New Roman', serif");
if(a.font==="arial")root.style.setProperty("--font","Arial, Helvetica, sans-serif");
document.title=(p.name||"Portfolio")+" | Portfolio";
document.querySelector('meta[name="description"]')?.setAttribute("content",p.intro||"Professional portfolio");

function brand(){const b=link("", "#home", "brand");const mark=el("span","brand-icon",(p.name||"P").trim().slice(0,1).toLowerCase());mark.append(el("span","","."));append(b,mark,el("span","",p.name||"Portfolio"));b.setAttribute("aria-label",(p.name||"Portfolio")+", home");return b;}
document.querySelector(".nav-wrap .brand").replaceWith(brand());
const nav=id("nav");nav.replaceChildren();
for(const [key,label] of sections.filter(x=>x[0]!=="contact"))if(show[key])append(nav,link(label,"#"+key));
custom.forEach((x,i)=>append(nav,link(x.navLabel||x.title,"#custom-"+i)));
if(show.contact)append(nav,link("Contact","#contact"));
const oldResume=document.querySelector(".nav-resume");if(resumeURL)oldResume.replaceWith(resume("Résumé ↗","nav-resume"));else oldResume.remove();

const hero=id("home"),copy=el("div","hero-copy");
if(p.availability){const avail=el("p","availability");append(avail,el("span"),document.createTextNode(p.availability));copy.append(avail);}
const h1=el("h1","",p.greeting||p.name||"My portfolio");if(!/[.!?]$/.test(h1.textContent))h1.append(el("span","dot","."));copy.append(h1);
const headline=el("p","hero-headline",p.headline||"");if(p.headlineAccent)append(headline,document.createTextNode(" "),el("em","",p.headlineAccent));if(p.headline||p.headlineAccent)copy.append(headline);
if(p.intro)copy.append(el("p","hero-description",p.intro));
const actions=el("div","hero-actions");if(show.work)append(actions,link("Explore my projects ↘","#work","button primary"));if(resumeURL)append(actions,resume("View résumé ↗","button outline"));if(!show.work&&show.contact)append(actions,link("Get in touch ↘","#contact","button primary"));if(actions.children.length)copy.append(actions);
const social=el("div","social-links");append(social,external("GitHub ↗",contact.github),external("LinkedIn ↗",contact.linkedin),link("Email me ↗",email?"mailto:"+email:""));if(social.children.length)copy.append(social);
const visual=el("div","hero-visual");
append(visual,el("div","visual-grid"),el("div","visual-orbit orbit-a"),el("div","visual-orbit orbit-b"));
const identity=el("div","hero-identity"), initials=()=>{const words=(p.name||"Portfolio").trim().split(/\s+/);const n=el("span","initials",words.length>1?words[0][0]+words.at(-1)[0]:words[0].slice(0,2));n.append(el("span","","."));return n;};
if(safeImage(p.photo)){const img=el("img","headshot");img.src=safeImage(p.photo);img.alt=p.name||"Profile photo";img.onerror=()=>identity.replaceChildren(initials());identity.append(img);}else identity.append(initials());
const vt=el("div","visual-title");append(vt,el("h2","",p.name||"Portfolio"),p.location?el("p","",p.location):null);
const tiles=el("div","visual-tiles");
function tile(label,subtitle,href,download){const t=link("",href,"visual-tile"+(download?" tile-wide":""),download?{download:fileName}:{});if(!t)return;const text=el("span","",label);text.append(el("strong","",subtitle));append(t,text,el("span","tile-symbol",download?"↓":"↗"));tiles.append(t);}
if(show.work)tile("Projects","My work","#work");if(show.experience)tile("Experience","My journey","#experience");if(resumeURL)tile("Résumé","Download PDF",resumeURL,true);if(!tiles.children.length&&show.contact)tile("Contact","Let's connect","#contact");
append(visual,identity,vt,tiles.children.length?tiles:null);append(hero,copy,visual);

const highs=id("highlights"),edu=array(data.education)[0],job=array(data.experience)[0];
function highlight(label,title,sub){if(!title)return;const n=el("article");append(n,el("p","",label),el("strong","",title),sub?el("span","",sub):null);highs.append(n);}
if(edu){highlight("Education",edu.shortName||edu.institution,edu.degree);if(edu.showGPA!==false&&edu.gpa)highlight("Academic GPA",edu.gpa,"Current cumulative GPA");}
if(job)highlight("Experience",job.title,job.organization);
highs.hidden=a.showHighlights===false||!highs.children.length;
highs.style.gridTemplateColumns="repeat("+Math.max(1,highs.children.length)+", minmax(0,1fr))";
append(id("project-profile-link"),external("GitHub profile ↗",contact.github,"text-link"));

const exp=id("experience"), expGrid=el("div","experience-grid");
append(exp,heading("Experience","Beyond the classroom.",resume("Full résumé ↗","text-link")),expGrid);
array(data.experience).forEach((item,i)=>{
 if(!item.title)return;
 const card=el("article","experience-card"+(i===0?" main-experience":""));
 const header=el("div","experience-header");append(header,el("p","",item.organization||""),el("span","",item.dates||""));
 append(card,header,el("h3","",item.title),item.description?el("p","",item.description):null,item.metric?el("strong","metric",item.metric):null,item.metricCaption?el("p","",item.metricCaption):null);
 const list=array(item.highlights).filter(Boolean);if(list.length){const ul=el("ul");list.forEach(x=>ul.append(el("li","",x)));card.append(ul);}
 expGrid.append(card);
});
if(!expGrid.children.length)exp.hidden=true;
const about=id("about"), al=el("div","wrap about-layout"), intro=el("div"), skills=el("div","skills-panel"), aboutData=data.about||{};
append(intro,el("p","section-label","About me"),el("h2","multiline",aboutData.heading||"About me"),aboutData.bio?el("p","about-text multiline",aboutData.bio):null);
array(data.education).forEach(item=>{if(!item.institution)return;const card=el("div","education-card");append(card,el("span","","Education"),el("h3","",item.institution),el("p","",[item.degree,item.dates].filter(Boolean).join(" · ")),item.showGPA!==false&&item.gpa?el("p","","GPA: "+item.gpa):null,item.details?el("p","multiline",item.details):null);intro.append(card);});
skills.append(el("h3","","Skills & background"));array(data.skills).forEach((group,i)=>{if(!group.name)return;const item=el("details");if(i===0)item.open=true;item.append(el("summary","",group.name));const tags=el("div","skill-tags");array(group.items).filter(Boolean).forEach(x=>tags.append(el("span","",x)));item.append(tags);skills.append(item);});
append(al,intro,skills.children.length>1?skills:null);about.append(al);

const cert=id("certifications"), certGrid=el("div","credential-grid");append(cert,heading("Credentials","Certifications & awards."),certGrid);
array(data.certifications).forEach(item=>{if(!item.title)return;const card=el("article","experience-card");append(card,el("h3","",item.title),el("p","",[item.issuer,item.date].filter(Boolean).join(" · ")),item.description?el("p","multiline",item.description):null,external(item.linkLabel||"View credential ↗",item.url,"text-link"));certGrid.append(card);});
if(!certGrid.children.length)cert.hidden=true;
const customContainer=id("custom-sections");
custom.forEach((item,i)=>{const section=el("section","section custom-section");section.id="custom-"+i;const wrap=el("div","wrap");append(wrap,heading(item.label||"Additional information",item.title),item.body?el("p","custom-body multiline",item.body):null);if(safeImage(item.image)){const img=el("img","custom-image");img.src=safeImage(item.image);img.alt=item.imageAlt||item.title;wrap.append(img);}append(wrap,external(item.linkLabel||"Learn more ↗",item.url,"button outline"));section.append(wrap);customContainer.append(section);});

const ct=id("contact"),cg=el("div","wrap contact-grid"),ctIntro=el("div"),ctLinks=el("div","contact-links");
append(ctIntro,el("p","section-label","Get in touch"),el("h2","","Let's connect."),contact.message?el("p","multiline",contact.message):null);
if(email){append(ctLinks,link("Send me an email ↗","mailto:"+email));const b=el("button","","Copy email address ⧉");b.id="copy-email";b.type="button";ctLinks.append(b);}
append(ctLinks,external("Visit my GitHub ↗",contact.github),external("Connect on LinkedIn ↗",contact.linkedin),resume("Download résumé ↓","",true));
array(contact.links).forEach(x=>append(ctLinks,external(x.label||"Website ↗",x.url)));
const copyStatus=el("p");copyStatus.id="copy-status";copyStatus.setAttribute("role","status");ctLinks.append(copyStatus);append(cg,ctIntro,ctLinks);ct.append(cg);
append(id("footer-content"),brand(),el("span","","© "+new Date().getFullYear()),link("Back to top ↑","#home"));
})();
