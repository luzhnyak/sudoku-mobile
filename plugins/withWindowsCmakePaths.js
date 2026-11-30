const { withAppBuildGradle } = require('expo/config-plugins');

// Android SDK's Ninja needs object paths to stay below the Windows path limit.
const windowsCmakeConfiguration = `
if (System.getProperty("os.name").startsWith("Windows")) {
    android.defaultConfig.externalNativeBuild.cmake.arguments.add("-DCMAKE_OBJECT_PATH_MAX=245")
}
`;

module.exports = function withWindowsCmakePaths(config) {
  return withAppBuildGradle(config, (config) => {
    if (!config.modResults.contents.includes(windowsCmakeConfiguration.trim())) {
      config.modResults.contents += windowsCmakeConfiguration;
    }
    return config;
  });
};
