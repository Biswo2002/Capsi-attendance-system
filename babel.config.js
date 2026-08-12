module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    [
      'module-resolver',
      {
        root: ['./src'],
        alias: {
          '$/Routes': './src/Routes',
          '$/components': './src/components',
          '$/services': './src/services',
          '$/configs': './src/configs',
          '$/screens': './src/screens',
          '$/assets': './src/assets',
          '$/routes': './src/routes',
          '$/styles': './src/styles',
          '$/hooks': './src/hooks',
          '$/types': './src/types',
          '$/utils': './src/utils',
          '$/redux': './src/redux',
          '$/shared': './src/shared',
          '$/context': './src/context',
          '$/private': './src/screens/private',
          '$/public': './src/screens/public',
          '$/private-attendance': './src/screens/private/attendance',
          '$/private-history': './src/screens/private/history',
        },
      },
    ],
  ],
};
