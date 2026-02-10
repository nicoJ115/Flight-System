const path = require("path");

module.exports = {
  mode: "development",
  entry: "./src/index.js", // Input
  output: {
    path: path.resolve(__dirname, "dist"),
    filename: "bundle.js", // Output
  },
  watch: true, // Rebuilds automatically on save
};
