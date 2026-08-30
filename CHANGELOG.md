# Changelog

All notable changes to Heta - Tab Helper will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

[Unreleased]

## [1.1.0] - 2025-10-17

### Added

- **URL Extractor**: Two new export format parameters

  - `<urlo>` - Extract URL origin (scheme://host:port) following CORS/security standards
  - `<urlp>` - Extract URL path (origin + pathname without query parameters or fragments)
  - Smart default port removal: automatically removes port 80 for HTTP and 443 for HTTPS
  - Updated parameter documentation with examples in the format template selector

- **Instance Manager**: New append mode state persistence

  - Instance now remembers whether tabs were last opened in "Replace" or "Append" mode
  - Users can continue working in the same mode when reopening instances
  - Improved workflow consistency for tab management

- **URL Editor**: New feature for batch URL transformation
  - Edit and transform multiple URLs using find & replace functionality
  - Efficient bulk operations for URL modification
  - Streamlined interface for quick URL updates

### Fixed

- **Profile Management**: Resolved critical data persistence issue
  - Instance manager state (including last saved time, last opened time, and mode preferences) was not being saved when exporting/importing profiles
  - Now properly saves and restores complete instance data with profile operations
  - Users can backup and restore full extension state without losing instance history

### Changed

- **URL Extractor**: Enhanced available parameters display
  - Added new parameters to the parameters help dialog
  - Improved documentation and examples for each export format option

## [1.0.1] - 2025-10-08

### Added

- **Initial Release** - Core features for tab and URL management
  - **Batch URL Generator**: Generate multiple URLs from patterns using `{id}` or `{idp}` (zero-padded) placeholders with configurable start/end ranges
  - **URL Extractor**: Export current window tabs with customizable templates using placeholders like `<id>`, `<idp>`, `<url>`, and `<name>`
  - **Domain Blocker**: Block and unblock websites using Chrome's `declarativeNetRequest` API with support for bulk domain operations
  - **URL Redirects**: Create, edit, and delete URL redirect rules with wildcard support and bulk import capability
  - **Profile Manager**: Create, load, delete, and rename profiles to save and restore extension settings and states

### Features

- Batch URL processing with configurable batch sizes to avoid browser overload
- Real-time preview of formatted output in URL Extractor
- Bulk domain operations with success/failure feedback
- Import/Export profiles in JSON format supporting multiple profiles at once
- Material-UI based responsive interface
- Chrome Storage API integration for persistent data storage
- Manifest V3 compliant extension architecture
