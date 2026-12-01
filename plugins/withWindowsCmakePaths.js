const { withAppBuildGradle, withProjectBuildGradle } = require('expo/config-plugins');

// Android SDK's Ninja needs object paths to stay below the Windows path limit.
const windowsCmakeConfiguration = `
if (System.getProperty("os.name").startsWith("Windows")) {
    android.defaultConfig.externalNativeBuild.cmake.arguments.add("-DCMAKE_OBJECT_PATH_MAX=245")
}
`;

// Ninja 1.10.2 bundled with CMake 3.22.1 cannot handle long generated filenames
// even when CMake cannot shorten them further. 3.31.6 bundles Ninja 1.12.1.
const windowsCmakeToolchainConfiguration = `
if (System.getProperty("os.name").startsWith("Windows")) {
    android.externalNativeBuild.cmake.version = "3.31.6"
}
`;

// Libraries have their own CMake invocations; the app's arguments do not reach them.
// finalizeDsl runs after each library has populated its native build configuration.
const windowsLibraryCmakeConfiguration = `
if (System.getProperty("os.name").startsWith("Windows")) {
    subprojects { subproject ->
        subproject.plugins.withId("com.android.library") {
            subproject.extensions.getByName("androidComponents").finalizeDsl { androidDsl ->
                def arguments = androidDsl.defaultConfig.externalNativeBuild.cmake.arguments
                arguments.removeAll { it.startsWith("-DCMAKE_OBJECT_PATH_MAX=") }
                arguments.add("-DCMAKE_OBJECT_PATH_MAX=245")
            }
        }
    }
}
`;

module.exports = function withWindowsCmakePaths(config) {
  config = withAppBuildGradle(config, (config) => {
    if (!config.modResults.contents.includes(windowsCmakeConfiguration.trim())) {
      config.modResults.contents += windowsCmakeConfiguration;
    }
    if (!config.modResults.contents.includes(windowsCmakeToolchainConfiguration.trim())) {
      config.modResults.contents += windowsCmakeToolchainConfiguration;
    }
    return config;
  });
  return withProjectBuildGradle(config, (config) => {
    if (!config.modResults.contents.includes(windowsLibraryCmakeConfiguration.trim())) {
      config.modResults.contents += windowsLibraryCmakeConfiguration;
    }
    return config;
  });
};
