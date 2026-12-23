export default {
  testDir: "./tests",
  use: {
    baseURL: process.env.TEST_BASE_URL || "http://127.0.0.1:4182",
    channel: "chrome",
  },
  outputDir: "./test-results",
};
