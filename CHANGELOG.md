# Changelog

All notable changes to the PulseChain Validator Staking Launchpad will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.2.5] - 2026-11-29

### Changed
- Stake checks use the official beacon at `rpc-beacon.pulsechain.com`. The execution RPC is not a beacon, so it is not used for validator lookups.
- The wallet network, receipt checks, and deposit history use `rpc.pulsechain.com` first, with PublicNode as the fallback.
- Transaction and validator links open Otterscan at `otter.pulsechain.com`, which reads the same official PulseChain endpoints.

### Removed
- `rpc.gigatheminter.com` no longer answers, so it is not used as a fallback.

## [1.2.4] - 2026-11-29

### Fixed
- Deposit transactions no longer set a gas fee cap. The previous cap was far below the PulseChain base fee, so a wallet that kept it could not get the transaction into a block. The wallet now prices the deposit. The amount stays 32,000,000 PLS.

### Changed
- A deposit that has been sent stays locked until it is confirmed. If confirmation times out, Check again looks for the receipt. Deposit again asks before sending another 32,000,000 PLS, and it does not send if the first transaction has already confirmed.
- The page shows where each validator's withdrawals go, and says when that address is not the connected wallet.
- A deposit is sent only while the wallet is on PulseChain (chain ID 369).
- The Windows, macOS, and Linux launchers serve the page on this computer only.
- The stylesheet is part of the app. The page no longer loads Tailwind from a CDN.
- Deposit data is refused when the pubkey, withdrawal credentials, signature, or deposit data root is missing or the wrong length. The deposit message root is not used in place of the deposit data root.

## [1.2.3] - 2026-10-28

### Fixed
- Stake availability no longer counts a failed, rate-limited, or empty RPC response as ready to deposit. The same deposit file could previously finish with different ready counts, including every key looking available.
- Deposit buttons stay disabled until that key is confirmed absent from the beacon chain and from recent deposit-contract history. A lookup that does not succeed leaves the key unchecked.
- Choosing a deposit file again cancels the check already in flight, so a late response cannot overwrite the new list or its count.
- The summary still renders when nothing is ready, including while the check is running.

### Added
- Validator lookups are batched to healthy beacon endpoints (about 100 keys at a time) with backoff when a node responds 429, instead of one request per key fired all at once.
- A beacon endpoint is used only after it reports a synced node and returns a real validator payload. If more than one healthy beacon is configured, a key is ready only when they agree it is absent, and any node seeing it as present blocks the deposit.
- Recent deposit-contract logs cover the wait before a confirmed deposit appears on the beacon chain. Keys deposited in this session stay marked deposited even if that lookup is still catching up.
- The summary counts ready, already deposited, and not checked. Unverified keys can be retried without sending a deposit.
- The deposit is checked once more immediately before the transaction is sent.

### Changed
- The header names the beacon endpoint that passed the health check. Execution RPCs remain the wallet, receipt, and deposit-log path.

## [1.2.2] - 2026-06-10

### Fixed
- Deposit button remained clickable during the async send + confirmation process (could lead to accidental duplicate clicks).

### Changed
- Increased transaction confirmation timeout from 3 minutes to 5 minutes for better handling of slow networks or temporary RPC issues.
- Button is now properly disabled immediately after confirming a deposit and re-enabled on error paths for easy retry.

## [1.2.1] - 2026-06-09

### Fixed
- False "Transaction failed" status shown in UI even when deposits succeeded on-chain (caused by unreliable receipt polling from the wallet-connected RPC).

### Added
- Robust multi-RPC fallback polling for transaction receipts using all configured PulseChain endpoints.
- Specific error classification in the deposit catch block (user rejected, insufficient funds, gas errors, etc.).

### Changed
- Slightly increased default gas fee settings (`maxFeePerGas` / `maxPriorityFeePerGas`) for faster and more reliable transaction inclusion.
- Minor improvements to status messages and waiting UI during confirmation.

## [1.2.0] - 2026-05-28

### Added
- `CHANGELOG.md` following the Keep a Changelog format.
- Visible application version in the UI footer.
- RPC status indicator in the header (shows which endpoint is currently being used).
- Automatic update of the RPC indicator when the app falls back to a different endpoint.

### Changed
- Restructured header layout: RPC status indicator moved below the logo on the top left for better visual hierarchy.
- Improved internal RPC fallback handling with user-visible feedback.
- Docker workflow improvements (updated actions to newer versions, refined tagging strategy so `latest` is only updated on real releases).

### Fixed
- Docker image is now publicly accessible and working correctly.

## [1.1.1] - 2026-03-??

### Added
- Multiple PulseChain RPC endpoints with automatic fallback for improved reliability, including PublicNode and pulsechain.com.
- Beacon chain status checks now use fallback logic.

### Changed
- Wallet network configuration now provides multiple RPC URLs for redundancy.

## [1.1.0] - 2026-03-07

### Added
- Docker support (nginx:alpine based image).
- Code comments and documentation improvements.

## [1.0.0] - 2026-03-03

### Added
- Initial public release.
- Core functionality: wallet connection, deposit file upload, validator status checking, and one-click deposits on PulseChain.
- Support for Internet Money Wallet and MetaMask.
- Completely local operation (no data uploaded to servers).

[Unreleased]: https://github.com/DavidFeder/pulsechain-staking-launchpad-validatorstore/compare/v1.2.5...HEAD
[1.2.5]: https://github.com/DavidFeder/pulsechain-staking-launchpad-validatorstore/compare/v1.2.4...v1.2.5
[1.2.4]: https://github.com/DavidFeder/pulsechain-staking-launchpad-validatorstore/compare/v1.2.3...v1.2.4
[1.2.3]: https://github.com/DavidFeder/pulsechain-staking-launchpad-validatorstore/compare/v1.2.2...v1.2.3
[1.2.2]: https://github.com/DavidFeder/pulsechain-staking-launchpad-validatorstore/compare/v1.2.1...v1.2.2
[1.2.1]: https://github.com/DavidFeder/pulsechain-staking-launchpad-validatorstore/compare/v1.2.0...v1.2.1
[1.2.0]: https://github.com/DavidFeder/pulsechain-staking-launchpad-validatorstore/compare/v1.1.1...v1.2.0
[1.1.1]: https://github.com/DavidFeder/pulsechain-staking-launchpad-validatorstore/releases/tag/v1.1.1
[1.1.0]: https://github.com/DavidFeder/pulsechain-staking-launchpad-validatorstore/releases/tag/v1.1
[1.0.0]: https://github.com/DavidFeder/pulsechain-staking-launchpad-validatorstore/releases/tag/v1.0
