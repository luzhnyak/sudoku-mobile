const withWindowsCmakePaths = require('../../plugins/withWindowsCmakePaths');

async function configureGradle(contents: string): Promise<string> {
  const config = withWindowsCmakePaths({ name: 'Sudoku', slug: 'sudoku-mobile' });
  const result = await config.mods.android.appBuildGradle({
    ...config,
    modRequest: {
      platform: 'android',
      modName: 'appBuildGradle',
      projectRoot: process.cwd(),
    },
    modResults: { language: 'groovy', contents },
  });
  return result.modResults.contents;
}

test('configures CMake to shorten object paths for Windows Ninja', async () => {
  const result = await configureGradle('android {\n}\n');

  expect(result).toContain('if (System.getProperty("os.name").startsWith("Windows"))');
  expect(result).toContain('android.defaultConfig.externalNativeBuild.cmake.arguments.add("-DCMAKE_OBJECT_PATH_MAX=245")');
});

test('preserves the existing Gradle configuration', async () => {
  const original = 'android {\r\n    namespace "com.luzhnyak.sudoku"\r\n}\r\n';

  expect(await configureGradle(original)).toMatch(original);
});

test('keeps the Gradle configuration stable across repeated prebuilds', async () => {
  const first = await configureGradle('android {\n}\n');

  expect(await configureGradle(first)).toBe(first);
});
