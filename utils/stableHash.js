// Turns a string into a number that is always the same for the same string and
// looks unrelated for similar strings. Used to put a list in a fixed but
// mixed-up order, or to make pages differ from each other in a repeatable way.
export default function stableHash(text = '') {
  let hash = 41;
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash * 31 + text.charCodeAt(i)) % 4294967296;
  }
  return hash;
}
