const express = require("express");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 3000;
app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

const profiles = [
  { keys:["python","backend developer","software developer"], summary:"We are looking for a motivated Python Developer to build, test, and maintain reliable software applications.", responsibilities:["Develop and maintain applications using Python.","Write readable, reusable, and maintainable code.","Work with databases, APIs, and application testing.","Debug issues and collaborate with the development team."], skills:["Python","Object-oriented programming","SQL","API development","Git"], preferred:"Knowledge of Django, Flask, or FastAPI is an advantage." },
  { keys:["java"], summary:"We are looking for a Java Developer to design, develop, test, and maintain software applications.", responsibilities:["Develop application components using Java.","Apply object-oriented programming principles.","Write and test reusable code and resolve defects.","Collaborate with team members during development."], skills:["Java","Object-oriented programming","SQL","Exception handling","Git"], preferred:"Knowledge of Spring Boot or REST APIs is an advantage." },
  { keys:["data analyst","analytics"], summary:"We are looking for a Data Analyst to interpret data and produce useful insights that support business decisions.", responsibilities:["Collect, clean, and analyze datasets.","Prepare reports and dashboards to communicate findings.","Identify trends, patterns, and data-quality issues.","Work with stakeholders to understand reporting requirements."], skills:["Excel","SQL","Data visualization","Statistics","Analytical problem-solving"], preferred:"Knowledge of Python, Power BI, or Tableau is an advantage." },
  { keys:["ui/ux","ui ux","ux designer","user experience"], summary:"We are looking for a UI/UX Designer to create clear, accessible, and user-friendly digital experiences.", responsibilities:["Create wireframes, user flows, and interface prototypes.","Translate user requirements into simple design solutions.","Work with developers to implement and refine designs.","Review feedback and improve usability."], skills:["Wireframing","Prototyping","Visual design","User research","Design communication"], preferred:"Experience with Figma or similar design tools is an advantage." },
  { keys:["database administrator","dba"], summary:"We are looking for a Database Administrator to support database availability, security, and performance.", responsibilities:["Monitor and maintain database systems.","Assist with backups, recovery, and access management.","Review queries and help improve database performance.","Troubleshoot issues and document changes."], skills:["SQL","Relational database concepts","Backup and recovery","Database security","Troubleshooting"], preferred:"Knowledge of MySQL or PostgreSQL is an advantage." },
  { keys:["web developer","frontend developer","front-end"], summary:"We are looking for a Web Developer to build and maintain responsive websites and web applications.", responsibilities:["Develop responsive web pages and user interfaces.","Implement features using web technologies.","Test pages across browsers and screen sizes.","Work with designers and developers to improve usability."], skills:["HTML","CSS","JavaScript","Responsive design","Browser debugging"], preferred:"Knowledge of React, Node.js, or REST APIs is an advantage." },
  { keys:["machine learning","ml engineer","ai engineer"], summary:"We are looking for a Machine Learning Engineer to prepare data, develop models, and evaluate model performance.", responsibilities:["Prepare datasets for model development.","Train and evaluate machine learning models.","Document experiments and communicate model results.","Collaborate with the team to integrate models into applications."], skills:["Python","Statistics","Data preprocessing","Machine learning fundamentals","Model evaluation"], preferred:"Knowledge of pandas, scikit-learn, or TensorFlow is an advantage." }
];

function clean(value, fallback = "Not specified") {
  return typeof value === "string" && value.trim() ? value.trim().replace(/\s+/g, " ").slice(0, 300) : fallback;
}
function profileFor(title) {
  const q = title.toLowerCase();
  return profiles.find(p => p.keys.some(k => q.includes(k))) || {
    summary: `We are looking for a ${title} to contribute to team goals and complete role-related responsibilities effectively.`,
    responsibilities: [`Perform tasks related to the ${title} role.`, "Work with team members to plan and complete assigned projects.", "Follow quality standards and document work.", "Communicate progress and suggest improvements."],
    skills: ["Problem-solving", "Communication", "Teamwork", "Time management"],
    preferred: "Relevant projects, internships, or practical experience are an advantage."
  };
}
function generate(input) {
  const title = clean(input.jobTitle, "Software Developer");
  const company = clean(input.company);
  const location = clean(input.location);
  const qualification = clean(input.qualification, "A relevant degree or diploma");
  const experience = clean(input.experience, "Fresher");
  const p = profileFor(title);
  const enteredSkills = clean(input.skills, "").split(",").map(s => s.trim()).filter(Boolean).slice(0, 12);
  const skills = enteredSkills.length ? enteredSkills : p.skills;
  const sections = [
    `JOB TITLE\n${title}`,
    `COMPANY\n${company}`,
    `LOCATION\n${location}`,
    `JOB SUMMARY\n${p.summary}`,
    `KEY RESPONSIBILITIES\n${p.responsibilities.map(x => "• " + x).join("\n")}`,
    `REQUIRED SKILLS\n${skills.map(x => "• " + x).join("\n")}`,
    `QUALIFICATIONS\n• ${qualification}.\n• Understanding of core concepts and tools relevant to the role.\n• Good communication, teamwork, and problem-solving skills.`,
    `EXPERIENCE\n${experience}`,
    `PREFERRED\n${p.preferred}`,
    `REVIEW NOTE\nReview and adapt this academic draft to the actual employer requirements before publishing.`
  ];
  return { jobTitle: title, description: sections.join("\n\n"), source: "role-specific-templates" };
}
app.get("/api/health", (req, res) => res.json({ status: "ok", lstmModelPresent: fs.existsSync(path.join(__dirname, "models", "lstm_model.keras")) }));
app.post("/api/generate", (req, res) => {
  try { res.json(generate(req.body || {})); }
  catch (e) { res.status(400).json({ error: "Unable to generate. Please check the entered details." }); }
});
app.get("*", (req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));
app.listen(PORT, () => console.log(`AI Job Description Generator: http://localhost:${PORT}`));
