# Releasing react-native-dotgrid

From the repository root:

1. `npm run check`: type check (tsrs), lint (oxlint), tests, and a type check of the example app.
2. Run the example on a simulator: `npm run example:ios`.
3. `npm run smoke:pack`: installs the packed tarball into a copy of the example and runs Expo Doctor, an iOS prebuild and a web export.
4. Bump `version` in `packages/react-native-dotgrid/package.json` and add a `CHANGELOG.md` entry. Copy it to the root `CHANGELOG.md`.
5. Commit, then publish and tag:

```bash
npm publish -w react-native-dotgrid
git tag v<version> && git push origin main --tags
gh release create v<version> --notes-file <(sed -n '/^## <version>/,/^## /p' CHANGELOG.md | sed '$d')
```

`npm publish` runs the `prepare` script, which builds `dist/`. Only `dist`, `README.md`, `CHANGELOG.md` and `LICENSE` are published.
