const withWindowsCmakePaths = require('../../plugins/withWindowsCmakePaths');

async function configureGradle(contents: string, modName = 'appBuildGradle'): Promise<string> {
  const config = withWindowsCmakePaths({ name: 'Sudoku', slug: 'sudoku-mobile' });
  const result = await config.mods.android[modName]({
    ...config,
    modRequest: {
      platform: 'android',
      modName,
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

test.each(['appBuildGradle', 'projectBuildGradle'])('preserves the existing %s configuration', async (modName) => {
  const original = 'android {\r\n    namespace "com.luzhnyak.sudoku"\r\n}\r\n';

  expect(await configureGradle(original, modName)).toContain(original);
});

test.each(['appBuildGradle', 'projectBuildGradle'])('keeps %s stable across repeated prebuilds', async (modName) => {
  const first = await configureGradle('// Existing build configuration\n', modName);

  expect(await configureGradle(first, modName)).toBe(first);
});
