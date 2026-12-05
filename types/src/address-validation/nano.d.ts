/**
 * Validates a Nano (XNO) account address: the `nano_` prefix (or the legacy
 * `xrb_` prefix, which encodes the same account), a 52-character base32 public
 * key and an 8-character checksum, which must equal the 5-byte Blake2b hash of
 * the public key in reverse byte order.
 *
 * @param {string} address The address to validate.
 * @returns {NanoAddressValidationResult}
 */
export function validateNanoAddress(address: string): NanoAddressValidationResult;
export type NanoAddressValidationFailure = import("./types.js").AddressValidationFailure;
export type NanoAddressValidationSuccess = {
    success: true;
    type: "nano";
};
export type NanoAddressValidationResult = NanoAddressValidationSuccess | NanoAddressValidationFailure;
