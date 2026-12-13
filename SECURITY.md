# Security Policy

## Pre-Release Reporting Instructions

ATHEON Celestial is currently a pre-release local candidate (`0.1.0-rc.1`). Before public release on GitHub, maintainers should enable GitHub Private Vulnerability Reporting (`[ENABLE_GITHUB_PRIVATE_VULNERABILITY_REPORTING_ON_PUBLISH]`) and replace this notice with the official security contact address.

Please **do not** disclose suspected vulnerabilities in public issues or pull requests.

## Security Model & Built-in Defenses

- **Offline & Stateless**: The library performs zero network requests, telemetry, cookies, file-system persistence, or credential handling.
- **Numeric Domain Validation**: Public functions reject `NaN`, `Infinity`, non-numeric types, and out-of-range coordinates or timestamps with `RangeError` or `TypeError`.
- **Resource Exhaustion Caps**: `exposure()` enforces a maximum 24-hour window (`86,400,000` ms), minimum `1,000` ms step, and maximum `10,000` intervals per call.
- **SVG Injection Prevention**: `renderSvg()` ignores untrusted star metadata (such as `name`, `id`, or arbitrary strings) and serializes only validated finite numbers and fixed hex color constants.

## Supported Versions

| Version | Status |
|---|---|
| `0.1.0-rc.1` | Pre-release local candidate |
