# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-14

### Fixed

- Manifest: the `stop_id` and `line` settings use the `string` type, as the store requires (`text` was rejected).

### Added

- First version of the Filibus Chartres integration, created from the Gladys JavaScript template.
- Filibus network device (Chartres) fed by the open real-time feed: vehicles in service, average delay and next bus at a watched stop.
- Scene triggers `bus_approaching` and `network_delayed`, scene action `refresh_network`, dashboard widget `network_status`.
- Manifest action to test the feed, descriptions and texts in English, French, German and Spanish, cover image, documentation in four languages.

### Removed

- The template demo devices and the Open-Meteo example.

### Changed

- SDK `@gladysassistant/integration-sdk` checked: 0.16.1 is already the latest version.

[Unreleased]: https://github.com/gboulvin/gladys-filibus-chartres/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-filibus-chartres/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-filibus-chartres/releases/tag/v1.1.0
