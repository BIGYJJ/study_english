/**
 * Anki CSV export helper.
 * Generates a CSV string from user word data.
 *
 * Columns: Word, Definition, Phonetic, POS, Examples, Stage
 * Examples are joined by " | " separator.
 * CSV fields are properly escaped for RFC 4180 compliance.
 */

/**
 * Escape a single CSV field.
 * Wraps in quotes if the field contains commas, quotes, or newlines.
 */
function escapeCSVField(value) {
  const str = String(value ?? "");
  if (str.includes(",") || str.includes('"') || str.includes("\n") || str.includes("\r")) {
    return '"' + str.replace(/"/g, '""') + '"';
  }
  return str;
}

/**
 * Generate a CSV string from user words data.
 *
 * @param {Array} userWords - Array of objects with fields: word, definition, phonetic, pos, stage, examples
 * @returns {string} CSV content
 */
export function generateAnkiCSV(userWords) {
  const headers = ["Word", "Definition", "Phonetic", "POS", "Examples", "Stage"];
  const rows = [headers.join(",")];

  for (const uw of userWords) {
    const examples = (uw.examples || [])
      .map((ex) => ex.sentence || ex)
      .filter(Boolean)
      .join(" | ");

    const stageLabel = uw.stage === 6
      ? "Mastered"
      : uw.stage > 0
        ? `Learning (${uw.stage}/5)`
        : "New";

    const row = [
      escapeCSVField(uw.word),
      escapeCSVField(uw.definition),
      escapeCSVField(uw.phonetic),
      escapeCSVField(uw.pos),
      escapeCSVField(examples),
      escapeCSVField(`Stage ${uw.stage}: ${stageLabel}`),
    ];
    rows.push(row.join(","));
  }

  return rows.join("\n") + "\n";
}
