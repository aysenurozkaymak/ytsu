//JavaScript kodlarını dönüştürüp çalıştırmak için
module.exports = function(api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: ["nativewind/babel", 'react-native-reanimated/plugin'], //react native reanimetad (animasyon sitesi)
  };
};
