# MobileStudio account security

## Current status

MobileStudio Preview 0.1.0 does not currently implement Roblox sign-in, account linking, cloud accounts, or publishing. It does not ask users for Roblox passwords, browser cookies, session tokens, or two-factor codes. Do not enter Roblox credentials into any MobileStudio field or third-party page claiming to be MobileStudio.

## Required design before Roblox account linking ships

1. Use only an official Roblox-supported authorization method and the exact scopes required. Verify current Roblox developer documentation and app eligibility before implementation. Never imitate Roblox's login page.
2. Never collect, store, transmit, or log a Roblox password, .ROBLOSECURITY cookie, one-time code, recovery code, or browser session.
3. Use a standards-based authorization-code flow with PKCE and a cryptographically random, single-use state value. Validate issuer, redirect URI, state, nonce when applicable, token audience, and expiry.
4. Keep access and refresh tokens out of browser storage, URLs, analytics, crash reports, and client logs. If a backend token exchange is permitted by the provider, store tokens only server-side, encrypted with managed keys, and restrict access by least privilege.
5. Request the minimum permissions needed. Do not request broad account access for basic editing. Publishing must require a clear user confirmation showing the destination experience and action.
6. Provide disconnect/logout and token revocation where supported. Delete stored tokens on disconnect and account deletion.
7. Protect backend endpoints with authentication, authorization checks, CSRF protection where applicable, rate limits, input validation, and audit logging that excludes secrets.
8. Use HTTPS everywhere. Keep secrets in a managed secret store; never commit credentials or private keys to Git.
9. Add dependency scanning, secret scanning, automated tests for authorization and access control, and a security review before public release.
10. Treat imported projects, plugins, and scripts as untrusted. Do not execute user scripts on the server or with access to account tokens.

## Reporting a vulnerability

Do not post passwords, cookies, tokens, or exploit details in public issues. Use GitHub private vulnerability reporting for this repository if enabled, or contact the repository owner privately with a concise report. Do not test against accounts or systems you do not own or have permission to assess.
