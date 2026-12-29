// Extends app.json so the Google Maps key comes from the environment, not git.
module.exports = ({ config }) => {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  if (!apiKey) return config;
  return {
    ...config,
    ios: { ...config.ios, config: { ...config.ios?.config, googleMapsApiKey: apiKey } },
    android: { ...config.android, config: { ...config.android?.config, googleMaps: { apiKey } } },
  };
};
