const appConfig = require('../../app.config');

afterEach(() => jest.useRealTimers());

test('embeds a UTC build number and preserves the existing Expo configuration', () => {
  jest.useFakeTimers().setSystemTime(new Date('2026-12-01T14:30:15.123Z'));
  const config = {
    name: 'Sudoku', version: '1.0.0', android: { package: 'com.luzhnyak.sudoku' },
    extra: { eas: { projectId: 'existing-project' }, router: { asyncRoutes: { web: true } } },
  };

  const result = appConfig({ config });

  expect(result).toEqual({ ...config, extra: { ...config.extra, buildNumber: '20261201-143015123' } });
  expect(config.extra).not.toHaveProperty('buildNumber');
});

test('generates a different number for a later build, including builds within the same second', () => {
  jest.useFakeTimers().setSystemTime(new Date('2026-12-01T14:30:15.123Z'));
  const first = appConfig({ config: {} }).extra.buildNumber;
  jest.setSystemTime(new Date('2026-12-01T14:30:15.456Z'));

  expect(appConfig({ config: {} }).extra.buildNumber).toBe('20261201-143015456');
  expect(appConfig({ config: {} }).extra.buildNumber).not.toBe(first);
});
