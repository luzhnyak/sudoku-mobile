// Expo embeds this configuration in each native build. Keep the identifier out
// of user settings so installing an APK always shows that APK's own build number.
module.exports = ({ config }) => ({
  ...config,
  extra: {
    ...config.extra,
    buildNumber: new Date().toISOString().replace(/[-:.]/g, '').replace('T', '-').replace('Z', ''),
  },
});
