/**
 * Site configuration. Edit this file, not app.js, to change contact details or integrations.
 * Nothing here is secret: it ships to every visitor's browser.
 */
window.SITE_CONFIG = {
  name: "Mehrab Atik",
  brand: "Datacrafter",
  role: "Data Analyst | Supply Chain & Manufacturing Analytics | Predictive Analytics | AI Solutions",
  email: "mehrabatik1234@gmail.com",           // from the Full-Supply-chain README
  linkedin: "https://www.linkedin.com/in/mehrab39",
  githubUser: "ipedatacrafter",

  // Contact form delivery. Leave empty until you create a free form endpoint (e.g. https://formspree.io/f/xxxx).
  // While empty, the form validates the message and offers to copy it, and says plainly that it was not sent.
  formEndpoint: "https://formspree.io/f/mnpvngqv",

  // Fetch live repository metadata (last update, stars) from the public GitHub API.
  // No token is used. If the request fails, the snapshot dates in projects.js are shown and labelled as such.
  liveGithub: true,
  snapshotDate: "8 Dec 2026"
};
