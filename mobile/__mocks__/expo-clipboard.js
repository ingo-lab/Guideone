/**
 * Jest manual mock for expo-clipboard (~7.0.x).
 *
 * Used in the test environment because expo-clipboard is listed in package.json
 * but may not be installed in CI / local node_modules at all times.
 * Individual test suites override these with jest.mock() where needed.
 *
 * R195 Phase B.5
 */
module.exports = {
  setStringAsync: jest.fn(() => Promise.resolve()),
  getStringAsync: jest.fn(() => Promise.resolve(null)),
  hasStringAsync: jest.fn(() => Promise.resolve(false)),
};
