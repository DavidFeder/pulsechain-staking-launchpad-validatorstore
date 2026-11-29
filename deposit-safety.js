// Pure checks for a PulseChain validator deposit. Shared by the page and tests.
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.DepositSafety = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const PULSE_CHAIN_ID = "0x171";
  const DEPOSIT_VALUE_PLS = "32000000";

  function cleanHex(str) {
    if (!str) return "0x";
    str = String(str).trim();
    return str.startsWith("0x") || str.startsWith("0X") ? "0x" + str.slice(2) : "0x" + str;
  }

  function hexBody(value) {
    const hex = cleanHex(value);
    if (!/^0x[0-9a-fA-F]*$/.test(hex)) return "";
    return hex.slice(2);
  }

  function checksumAddress(address) {
    if (typeof ethers !== "undefined" && ethers.utils && ethers.utils.getAddress) {
      return ethers.utils.getAddress(address);
    }
    return address;
  }

  // 0x01 credentials are 1 prefix byte, 11 zero bytes, then the 20-byte withdrawal address.
  function withdrawalDetails(credentials) {
    const body = hexBody(credentials).toLowerCase();
    if (!/^[0-9a-f]{64}$/.test(body)) return { kind: "invalid", address: "" };
    if (body.startsWith("01") && /^0{22}$/.test(body.slice(2, 24))) {
      return { kind: "execution", address: "0x" + body.slice(24) };
    }
    if (body.startsWith("00")) return { kind: "bls", address: "" };
    return { kind: "other", address: "" };
  }

  function withdrawalLabel(credentials, connectedAddress) {
    const info = withdrawalDetails(credentials);
    if (info.kind === "invalid") return { tone: "warn", text: "Withdrawal credentials missing or invalid" };
    if (info.kind === "bls") return { tone: "info", text: "Withdrawals use BLS credentials" };
    if (info.kind === "other") return { tone: "warn", text: "Withdrawal credentials are not a standard execution address" };
    let address = info.address;
    try {
      address = checksumAddress(address);
    } catch (err) {
      return { tone: "warn", text: "Withdrawal address could not be read" };
    }
    const connected = connectedAddress ? String(connectedAddress).toLowerCase() : "";
    if (!connected) return { tone: "info", text: "Withdrawals go to " + address };
    if (connected === address.toLowerCase()) {
      return { tone: "info", text: "Withdrawals go to " + address + "\nThis is the connected wallet." };
    }
    return { tone: "info", text: "Withdrawals go to " + address + "\nThis is not the connected wallet." };
  }

  // The contract reverts unless every field is present and the data root matches.
  // deposit_message_root is a different hash, so it is never accepted in place of the data root.
  function depositIsSendable(deposit) {
    if (!deposit || typeof deposit !== "object") return false;
    const pubkey = hexBody(deposit.pubkey || deposit.public_key || "");
    const credentials = hexBody(deposit.withdrawal_credentials || "");
    const signature = hexBody(deposit.signature || "");
    const root = hexBody(deposit.deposit_data_root || "");
    return /^[0-9a-fA-F]{96}$/.test(pubkey)
      && /^[0-9a-fA-F]{64}$/.test(credentials)
      && /^[0-9a-fA-F]{192}$/.test(signature)
      && /^[0-9a-fA-F]{64}$/.test(root);
  }

  return {
    PULSE_CHAIN_ID: PULSE_CHAIN_ID,
    DEPOSIT_VALUE_PLS: DEPOSIT_VALUE_PLS,
    cleanHex: cleanHex,
    withdrawalDetails: withdrawalDetails,
    withdrawalLabel: withdrawalLabel,
    depositIsSendable: depositIsSendable
  };
});
