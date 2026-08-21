/**
 * Registers every block type.
 *
 * Importing this module for its side effects is what populates the registry —
 * the renderer, editor and picker all read from there, so this is the single
 * place a new block file needs to be listed.
 */
import './text';
import './lists';
import './callout';
