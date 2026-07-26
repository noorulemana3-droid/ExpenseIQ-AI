const path = require("path");
const { getDefaultConfig } = require("expo/metro-config");

/**
 * Watch only apps/mobile + shared/ (not the whole monorepo).
 * Full-repo watchFolders caused Metro OOM on this machine.
 */
const projectRoot = __dirname;
const sharedRoot = path.resolve(projectRoot, "../../shared");

const config = getDefaultConfig(projectRoot);
config.watchFolders = [sharedRoot];
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, "node_modules"),
];

module.exports = config;
