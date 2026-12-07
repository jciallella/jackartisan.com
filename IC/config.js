// Iron Canopy site settings. Edit these without rebuilding anything.
window.IC_CONFIG = {
  // Leave empty on Netlify: Netlify Forms collects signups automatically.
  // On any other host, paste a form endpoint here (for example a Formspree
  // or Buttondown form URL) and the email box will post to it.
  signupEndpoint: "",
  // Only for the claude.ai preview copy: models stored as .glb.txt.
  modelsAsText: false,
  // Sections that wait for Jack's OK before they may show on the public site.
  //   "warden" = the "No cheaters. Every match has a Warden." section (Admin lane, ADM-9).
  // Until a name is in this list, that section is hidden on a public address. Opened on
  // this PC (or in the preview copy) it shows with an orange DRAFT tag so it can be read.
  // To approve it:   approved: ["warden"]
  approved: ["warden"]
};
