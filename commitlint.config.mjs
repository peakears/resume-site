// Commit messages drive the version number (see .releaserc.json), so CI lints
// every commit in a pull request against Conventional Commits.
const config = {
  extends: ["@commitlint/config-conventional"],
  // Dependabot writes "Bump ..." with a capital B, which subject-case rejects,
  // and offers no setting to change it. Skip only its dependency-update
  // commits; every other commit is still linted in full.
  ignores: [(message) => /^(build|fix|ci)\(deps(-dev)?\): Bump /.test(message)],
  rules: {
    // Only the header decides the release. Dependabot quotes upstream release
    // notes into commit bodies, which can run past 100 characters (lines with
    // URLs are already exempt), so body and footer length only warn.
    "body-max-line-length": [1, "always", 100],
    "footer-max-line-length": [1, "always", 100],
  },
};

export default config;
