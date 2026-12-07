# Changelog

## 0.4.0

### Added
- `levels` accepts a Reanimated shared value. VU frames are now built on the UI thread, so a live meter updates without re-rendering React.
- `vuStyle="peak"` draws each VU column as a peak: brightest at the top, a step dimmer under it, a dimmer body and faint dots above. Columns past the end of `levels` stay off.
- `palette.on` accepts a list of colours. A dot's value then picks its colour (dimmest first) instead of its opacity.
- `peakHalo` rings the newest VU column's peak and makes it breathe. Breathing stops while `paused` is set or Reduce Motion is on.
- `vu()` and `deriveVuLevelsFrame()` take an optional style.

### Fixed
- The frame driver no longer mutates a React ref that the UI thread holds a copy of. That raised a Worklets "Tried to modify key `current`" warning on every playback reset; the reset counter is now a shared value.
- Removed dependency arrays from Reanimated worklet hooks, which Reanimated 4.7 ignores on native and warns about.
- Palette colours are parsed by Skia, so named colours such as `white` work in the Skia renderer instead of falling back to green.

### Changed
- The matrix no longer calls `announceForAccessibility` on mount. It is still an accessible image with its label, but it no longer interrupts VoiceOver or TalkBack every time one appears.
- Tested against Expo SDK 58: React Native 0.88, React 19.3, Reanimated 4.7, Worklets 0.13, Skia 2.14 and react-native-svg 15.16.
- Built and type-checked with tsrs (TypeScript 7) and linted with oxlint.

## 0.3.2

### Fixed
- Fixed non-looping animations so they freeze on the final frame instead of wrapping back to frame `0`.
- Corrected VU meter rendering so columns fill bottom-up consistently in both the runtime generator and the `vu()` preset helper.
- Fixed invalid hex palette parsing so malformed colors fall back to the default active tint instead of producing `NaN` channels in the Skia renderer.
- Hardened matrix dimension handling so non-finite `rows` or `cols` degrade safely instead of hanging layout generation.
- Ignored stale `onFrame` callbacks that were queued before an animation pause/reset.
- Limited `announceForAccessibility` to initial mount to avoid repeated screen-reader announcements on dynamic label changes.
- Corrected malformed digit glyph presets for `0`, `1`, `3`, `6`, and `9`.
- Normalized the `normaliseFrames` fallback path so it respects requested `rows` and `cols` like the other code paths.

## 0.3.1

### Fixed
- Simplified the published package README to plain markdown so npm can render it reliably on the package page.

## 0.3.0

### Changed
- Rebuilt the library as a Skia-first renderer instead of the previous SVG + Reanimated-only implementation.
- Added an optional SVG fallback path rather than making SVG the primary rendering backend.
- Refactored the repo into a workspace layout with the published library under `packages/react-native-dotgrid` and the Expo app under `example`.
- Split animation state management from renderer drawing so Skia and SVG share the same packed-frame and shared-value pipeline.
- Tightened npm packaging so the ESM build is explicitly marked as ESM, tests are excluded from published type declarations, and the tarball only ships built artifacts and docs.

### Fixed
- Fixed the native iOS startup crash caused by calling non-worklet helpers from UI-thread rendering paths in the new Skia implementation.
- Removed worklet-unsafe helper usage from both the Skia path and the SVG fallback.
- Stopped publishing test declaration files and raw source files in the npm package.

### Added
- Added dedicated worklet-safe renderer helpers and regression tests covering renderer import boundaries and worklet helper behavior.
- Added packed-artifact smoke testing for the published package against a temporary Expo app.

## 0.2.0

### Added
- **Pre-generated preset constants** for web API parity:
  - `waveFrames`, `loaderFrames`, `pulseFrames`, `snakeFrames`, `rippleFrames`
  - `chevronLeftFrame`, `chevronRightFrame`
- **New presets**:
  - `generatePulseFrames()` / `pulse()` – global brightness pulse animation
  - `generateSnakeFrames()` / `snake()` – snake traversal with fading tail
  - `generateRippleFrames()` / `ripple()` – concentric wave effect
  - `chevronLeft()`, `chevronRight()` – directional indicator frames
  - `vu()` helper function – create static VU meter patterns from levels array
- **Matrix component tests** – comprehensive test suite covering all props and modes
- `paused` prop for controlled animation playback
- `presetLabel` prop for additional accessibility labeling

### Changed
- **BREAKING**: Default `size` changed from 12 to 10 (matches web template.md)
- Documentation improvements:
  - Added examples for both pre-generated constants and dynamic generators
  - Documented VU meter modes (live vs static)
  - Added comprehensive preset reference with options
- Example app now includes ripple demo and 3x3 showcase grid

### Fixed
- Static patterns now render without Reanimated overhead
- Frame normalization handles mismatched dimensions correctly

## 0.1.0

### Added
- Initial release with SVG + Reanimated Matrix component
- Core presets: digits, wave generator, loader, empty
- TypeScript types and utilities
- VU meter mode with live level updates
- Jest + ESLint setup
- Example Expo app skeleton
