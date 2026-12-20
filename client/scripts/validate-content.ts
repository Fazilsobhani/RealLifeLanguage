import { LANGUAGES } from '../src/content/languages';
import { SITUATIONS } from '../src/content/situations';
import { validateContent } from '../src/content/validate';

const errors = validateContent();
const concepts = SITUATIONS.reduce((n, s) => n + s.concepts.length, 0);

if (errors.length) {
  console.error(`Content validation failed with ${errors.length} problem(s):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log(`Content OK: ${SITUATIONS.length} situations, ${concepts} concepts, ${LANGUAGES.length} languages, ${concepts * LANGUAGES.length} expressions.`);
