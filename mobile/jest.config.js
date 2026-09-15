module.exports = {
  preset: 'jest-expo',
  // Jest executes CommonJS; Metro uses Lucide's React Native ESM export.
  moduleNameMapper: {
    '^lucide-react-native/icons/(.*)$': '<rootDir>/node_modules/lucide-react-native/dist/cjs/icons/$1.js',
  },
  testMatch: ['**/__tests__/**/*.test.[jt]s?(x)'],
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  testPathIgnorePatterns: ['/node_modules/', '/.tools/', '/android/', '/ios/'],
};
