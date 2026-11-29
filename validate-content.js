"use strict";
const fs = require("fs");
const path = require("path");
function validateContent(content, root) {
  const assert = (ok, message) => { if (!ok) throw new Error(message); };
  const text = v => typeof v === "string" && v.trim();
  const url = (v, hosts) => {
    if (!v) return true;
    try { const u = new URL(v); return u.protocol === "https:" && !u.username && !u.password && (!hosts || hosts.some(h => u.hostname === h || u.hostname.endsWith("." + h))); } catch { return false; }
  };
  const schema = require("./content-schema.json");
  function record(value, fields, label) {
    assert(value && typeof value === "object" && !Array.isArray(value), label + " must be an object.");
    assert(Object.keys(value).every(k => fields.some(f => f.name === k)), label + ": unexpected field. Remove unrecognized properties before publishing.");
    for (const f of fields) {
      const x = value[f.name];
      if (f.list) {
        assert(Array.isArray(x) && x.length <= 200, label + ": invalid list " + f.label);
        x.forEach(item => f.type === "object" ? record(item, f.fields, f.label) : assert(typeof item === "string" && item.length <= 12000, f.label + ": invalid text"));
      } else if (f.type === "object") record(x, f.fields, f.label);
      else {
        assert(typeof x === "string" && x.length <= (f.type === "text" ? 12000 : 2000), label + ": invalid " + f.label);
        if (f.required) assert(text(x), label + ": " + f.label + " is required.");
      }
    }
  }
  for (const c of schema) {
    const value = content[c.siteKey];
    if (c.list) {
      assert(Array.isArray(value) && value.length <= 200, c.label + ": invalid list.");
      if (c.fixedCount) assert(value.length === c.fixedCount, c.label + " requires exactly " + c.fixedCount + " entries.");
      value.forEach(item => record(item, c.fields, c.label));
    } else record(value, c.fields, c.label);
  }
  const foundationTitles = ["Repent and Believe", "Be Baptized", "Receive the Holy Spirit", "Renew Your Mind", "The Deep Things of God", "Continue the Race Set Before You", "Remain So"];
  assert(content.BIBLICAL_THEMES.every((x,i) => x.title === foundationTitles[i]), "Keep the seven Biblical Foundation titles and their order unchanged.");
  const studies = content.WORD_STUDIES;
  const studyIds = ["nature-of-god", "jesus-christ", "salvation", "baptism", "holy-spirit", "tongues", "deliverance", "healing", "warfare", "renewing", "discernment", "gifts", "fruit", "kingdom-authority", "mystery", "fullness", "abiding", "eternal-life", "gospel", "new-birth", "sanctification", "holiness", "mind-of-christ", "inner-man", "image-of-christ", "love-of-god", "glory-of-god", "gods-will", "prayer-fasting", "forgiveness", "temptation", "kingdom-of-god", "lords-supper", "resurrection", "return-of-christ", "unity-spirit"];
  assert(studies.length === studyIds.length && studyIds.every(id => studies.filter(s=>s.id===id).length===1), "Keep all 36 study identifiers unchanged.");
  const ids = content.CONTACT_TOPICS.flatMap(g=>g.topics.map(t=>t.id));
  assert(ids.every(id=>/^[a-z0-9-]+$/.test(id)) && new Set(ids).size===ids.length, "Contact topic IDs must be unique lowercase slugs.");
  const requiredTopics = ["general","first-visit","service-times","history","membership","events","salvation","repentance","baptism","holy-spirit","tongues","deliverance","healing","warfare","gifts","deep-things","biblical-understanding","discipleship","renewing","discernment","gods-will","prayer","pastoral","family","testimony","ministry","volunteer","outreach","giving","website","other"];
  assert(requiredTopics.every(id=>ids.includes(id)), "Keep the existing contact topic IDs so teaching and visitor links work.");
  const c = content.CHURCH;
  assert(/^[^,]+,\s*[^,]+,\s*[A-Z]{2}\s+\d{5}(?:-\d{4})?$/.test(c.address), "Address must be Street, City, ST ZIP.");
  assert(/^[A-Za-z0-9._+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(c.email), "A valid public email is required.");
  assert(text(c.facebookUrl) && url(c.facebookUrl,["facebook.com","fb.com","fb.watch"]), "Use a verified HTTPS Facebook link.");
  assert(url(c.givingUrl,["tithe.ly","tithely.com"]), "Use a verified HTTPS Tithely link or leave blank.");
  assert(!c.phone || /^[+\d().\s-]{7,30}$/.test(c.phone), "Invalid phone format.");
  const L = content.LEADERSHIP;
  assert(L && L.pastor && Array.isArray(L.team), "Leadership requires pastor and team.");
  const profile = (p, featured) => {
    assert(p && typeof p.name === "string" && typeof p.title === "string", "Leader name and title fields are required.");
    assert(featured || (text(p.name) && text(p.title)), "Every team member needs a name and role.");
    assert(Array.isArray(p.biography) && p.biography.every(x => typeof x === "string"), "Biography must be an array of paragraphs.");
    if (p.photo) {
      const photo = p.photo.replace(/^\//, "");
      assert(/^assets\/images\/[A-Za-z0-9_./-]+\.(webp|jpe?g|png)$/i.test(photo) && !photo.split("/").includes(".."), "Use a local approved image path.");
      assert(fs.existsSync(path.join(root, photo)), "Missing approved image: " + photo);
    }
  };
  profile(L.pastor, true); L.team.forEach(p => profile(p, false));
  assert(Array.isArray(L.pastor.journey) && L.pastor.journey.every(x => text(x.title) && text(x.description)), "Journey entries need a title and description.");
  assert(url(L.pastor.videoUrl), "Documentary URL must use HTTPS.");
  assert(Array.isArray(content.SERVICE_SCHEDULE) && content.SERVICE_SCHEDULE.every(s => text(s.day) && text(s.name) && typeof s.time === "string" && (!s.time || /^(?:[1-9]|1[0-2]):[0-5]\d [AP]M$/.test(s.time))), "Service times must use h:mm AM/PM.");
  assert(Array.isArray(content.UPCOMING_EVENTS) && content.UPCOMING_EVENTS.every(e => text(e.title) && /^\d{4}-\d{2}-\d{2}$/.test(e.date) && !isNaN(Date.parse(e.date)) && new Date(e.date).toISOString().slice(0,10) === e.date), "Events need a title and real YYYY-MM-DD date.");
  assert(Array.isArray(content.MINISTRIES) && content.MINISTRIES.every(m => text(m.name) && text(m.description)), "Ministries need a name and description.");
}
module.exports = { validateContent };
