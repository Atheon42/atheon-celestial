# Security Policy

## Reporting a Vulnerability

Please report suspected vulnerabilities privately via GitHub Private Vulnerability Reporting:
https://github.com/Atheon42/atheon-celestial/security/advisories/new

You may also contact the maintainers privately at `atheonyx@icloud.com`.

Please **do not** disclose suspected vulnerabilities in public issues or pull requests.

## Security Model & Built-in Defenses

- **Offline & Stateless**: The library performs zero network requests, telemetry, cookies, file-system persistence, or credential handling.
- **Numeric Domain Validation**: Public functions reject `NaN`, `Infinity`, non-numeric types, and out-of-range coordinates or timestamps with `RangeError` or `TypeError`.
- **Resource Exhaustion Caps**: `exposure()` enforces a maximum 24-hour window (`86,400,000` ms), minimum `1,000` ms step, and maximum `10,000` intervals per call.
- **SVG Injection Prevention**: `renderSvg()` ignores untrusted star metadata (such as `name`, `id`, or arbitrary strings) and serializes only validated finite numbers and fixed hex color constants.

## Supported Versions

| Version | Status |
|---|---|
| `0.1.x` | Supported |
