module.exports = {
  root: true,
  extends: '@react-native',
  // Native build output (ios/build holds Swift package checkouts with their own JS).
  ignorePatterns: ['ios/build/', 'android/build/', 'android/app/build/'],
};
