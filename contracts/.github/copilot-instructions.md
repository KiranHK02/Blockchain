This repository contains a small Hardhat project implementing a donation smart contract.

Key facts for an AI coding agent working here:

- Project layout
  - `contracts/Donation.sol` — primary Solidity contract (named `DecenDonate` in code). Review this for storage layout, events, modifiers, and public getters.
  - `scripts/deploy.js` — Hardhat deployment script that expects a contract named `Donation` (note mismatch with `DecenDonate`).
  - `hardhat.config.js` — network definitions (`hardhat` and `ganache`) and compiler version (0.8.20).
  - `package.json` — devDependency on `hardhat` and the project's npm scripts area is minimal.

- Big-picture architecture and flow
  - This is a single-contract repo. The contract manages NGOs, donation requests, donations mapping, and withdrawals.
  - Owner (deployer) is responsible for verifying NGOs via `verifyNGO` — many flows assume an `owner` controlled account.
  - Donation lifecycle: owner verifies NGO -> verified NGO creates DonationRequest -> donors call `donate` (payable) -> NGO withdraws when goal reached.

- Developer workflows (discovered from files)
  - Install dependencies: use your package manager to install dev deps (e.g., `npm install`).
  - Run a local Hardhat node or Ganache before deploying to the ganache network. Example (not included in repo):
    - Start Ganache GUI/CLI on port 7545 to match `hardhat.config.js`.
  - Deploy locally with Hardhat (script expects `Donation` contract name):
    - `npx hardhat run --network hardhat scripts/deploy.js`
    - For Ganache: `npx hardhat run --network ganache scripts/deploy.js`
  - Tests: none are provided. Keep changes small and add unit tests under `test/` when modifying behavior.

- Project-specific conventions & gotchas
  - Contract name mismatch: the Solidity contract is declared as `contract DecenDonate` but the deploy script loads `Donation` (`ethers.getContractFactory("Donation")`). Either update the contract name in Solidity to `Donation` or change the deploy script to use `DecenDonate` — otherwise deployment will fail.
  - Accounts: `hardhat.config.js` includes a single Ganache private key. When adding scripts/tests that require multiple accounts, follow that pattern or load keys from environment variables for safety.
  - Solidity version is pinned to 0.8.20 in Hardhat config — avoid introducing features incompatible with that version.

- Integration points and external dependencies
  - Hardhat (devDependency). No other external packages are declared.
  - Ganache (expected local JSON-RPC at http://127.0.0.1:7545) is used in the config — CI or developer machines should run Ganache if targeting that network.

- Quick examples (useful snippets to generate or edit)
  - Fix deploy script to match contract name:
    - Change `ethers.getContractFactory("Donation")` to `ethers.getContractFactory("DecenDonate")` or rename the solidity contract to `Donation`.
  - Example: call `verifyNGO` as owner from Hardhat script
    - Use `const [owner] = await hre.ethers.getSigners(); const contract = await Donation.deploy(); await contract.verifyNGO("GOVT-1", owner.address);`

- When editing, prefer minimal, testable changes
  - Add a simple unit test that deploys the contract, calls `verifyNGO`, creates a donation request, makes a donation using `fund` from another signer, and asserts `collectedAmount`.

If anything in this file is unclear or you want more detail (examples, tests, or CI instructions), say which part and I will expand or iterate.
