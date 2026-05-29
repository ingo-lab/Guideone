// Manual Jest mock for expo-clipboard.
// expo-clipboard is not installed as a native module in this project.
// This stub prevents module-not-found errors in test suites that mock it.
module.exports = {
  setStringAsync: jest.fn().mockResolvedValue(undefined),
  getStringAsync: jest.fn().mockResolvedValue(''),
  setString: jest.fn(),
  getString: jest.fn().mockReturnValue(''),
  hasStringAsync: jest.fn().mockResolvedValue(false),
};
