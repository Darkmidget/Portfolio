/* ========================================
   PORTFOLIO DATA - projects.js
   ========================================
   Profile + skills live here. Projects do NOT - each project is its own folder:

     src/data/projects/<project-id>/spec.js     card + quick-specs data
     src/data/projects/<project-id>/content.md  the full write-up (Markdown)
     resources/Pictures/<project-id>/           images
     resources/Videos/<project-id>/             videos

   ADD A PROJECT (creates all of the above and registers it in manifest.json):
     node tools/new-project.js my-project-id

   CHECK EVERYTHING BEFORE PUSHING (missing images, wrong filename case, etc.):
     node tools/check_projects.js

   The `projects` array below is built automatically from every loaded spec.js,
   in manifest.json order. See AI_CONTEXT.md for the full architecture.
   ======================================== */

const PORTFOLIO_DATA = {

  // ─── Profile ─────────────────────────────
  profile: {
    name: "Vincent Ho",
    title: "Software Developer & Engineer",
    bio: "As a versatile systems engineer, I blend robotics, electronics, coding, and business. Using a minimalistic approach, I bridge multidisciplinary gaps to design, CAD, prototype, and build efficient, high-impact functional solutions with assitance from AI tools",
    avatar: "resources/Pictures/self.png",
    links: {
      github: "https://github.com/Darkmidget",
      email: "vincentho322001@gmail.com",
      linkedin: "https://linkedin.com/in/vincent-darkmidget",
    }
  },

  // ─── Skills ──────────────────────────────
  skills: [
    { name: "Python", category: "Languages" },
    { name: "JavaScript", category: "Languages" },
    { name: "HTML/CSS", category: "Languages" },
    { name: "C/C++", category: "Languages" },
    { name: "Git", category: "Tools" },
    { name: "VS Code", category: "Tools" },
    { name: "Arduino", category: "Tools" },
    { name: "Raspberry Pi", category: "Tools" },
    { name: "Linux", category: "Tools" },
    { name: "Node.js", category: "Frameworks" },
    { name: "React", category: "Frameworks" },
    { name: "Express", category: "Frameworks" },
    { name: "Robotics", category: "Domains" },
    { name: "Web Development", category: "Domains" },
    { name: "Embedded Systems", category: "Domains" },
  ],

  // ─── Projects ────────────────────────────
  // Every spec.js assigns `window.PROJECT_<id> = {...}`. Collect them in load
  // (= manifest.json) order. Nothing to edit here when you add a project.
  projects: (function () {
    const seen = new Set();
    return Object.keys(window)
      .filter((k) => k.indexOf('PROJECT_') === 0)
      .map((k) => window[k])
      .filter((p) => {
        if (!p || typeof p !== 'object' || !p.id || seen.has(p.id)) return false;
        seen.add(p.id);
        return true;
      });
  })()
};
