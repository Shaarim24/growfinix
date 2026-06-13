/**
 * Conditional class name joiner utility.
 * Filters out falsy values and merges strings.
 * @param {...(string|boolean|null|undefined)} classes - List of class names to merge
 * @returns {string} - Combined class string
 */
export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}
