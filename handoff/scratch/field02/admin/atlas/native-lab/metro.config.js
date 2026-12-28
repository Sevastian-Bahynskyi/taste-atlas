// The demos live in the skill (../skills/taste-atlas/native/demos) so an agent can open one file and port it.
// Metro watches that folder and resolves its imports from this app's node_modules.
const { getDefaultConfig } = require("expo/metro-config");
const path = require("node:path");

const config = getDefaultConfig(__dirname);
const demos = path.resolve(__dirname, "../skills/taste-atlas/native");
config.watchFolders = [demos];
config.resolver.nodeModulesPaths = [path.resolve(__dirname, "node_modules")];
module.exports = config;
