/**
 * A site base for tests that check the base does not leak into a copied address. No range can have
 * it: `+` is in neither the repository-name grammar nor the origin grammar of `fork:init`. A base a
 * range could have, such as `/my-range`, fails those tests in the range that has it, or hides a leak
 * there, because the address holds it anyway (T-0092). `ShortLinkShare.test.ts` checks the
 * origin grammar and this range's own address.
 */
export const MADE_UP_BASE = '/made+up'
