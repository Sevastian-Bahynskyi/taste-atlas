// LAB_BASE_URL serves the web export from a sub-path (GitHub Pages: /taste-atlas/native); empty for local use.
module.exports = ({ config }) => ({ ...config, experiments: { ...config.experiments, baseUrl: process.env.LAB_BASE_URL ?? "" } });
