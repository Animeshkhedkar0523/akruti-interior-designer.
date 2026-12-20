/**
 * Generates TypeScript database types from your linked Supabase project.
 * Usage: set SUPABASE_PROJECT_REF in .env, then run `npm run cms:types`.
 */
import { execSync } from 'node:child_process';

const ref = process.env.SUPABASE_PROJECT_REF;
if (!ref || ref === 'YOUR_PROJECT_REF') {
  console.error('Set SUPABASE_PROJECT_REF in your environment or .env first.');
  process.exit(1);
}

execSync(`npx supabase gen types typescript --project-id ${ref} > src/lib/database.types.ts`, {
  stdio: 'inherit',
  shell: true,
});
console.log('Generated src/lib/database.types.ts');
