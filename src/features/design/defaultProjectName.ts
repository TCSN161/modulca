/**
 * The names the app itself gives to a project nobody named: the English one kept in the
 * database, and the default of the Finalize step, which is saved in the language of that moment.
 * Screens show the default of their own language instead; a name typed by the user stays.
 */
const DEFAULT_NAMES = new Set(["Untitled Project", "My Modular Home", "Proiectul meu", "Mijn project"]);

export function isDefaultProjectName(name: string | null | undefined): boolean {
  return !name?.trim() || DEFAULT_NAMES.has(name.trim());
}
