/**
 * Which states of a path this machine cannot make (spec 0012, area L). A case that needs one is skipped
 * there; on CI's Linux none may be, which `fork-init.test.ts` checks for its own cases and the hook's.
 */

/** Making a link to a file needs a right on Windows; a FIFO does not exist there. */
export const NO_LINKS = process.platform === 'win32'
export const NO_FIFOS = process.platform === 'win32'
/** Mode bits stop neither root nor Windows. */
export const NO_MODES = NO_LINKS || process.getuid?.() === 0
