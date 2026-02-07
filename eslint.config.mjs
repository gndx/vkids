import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import prettier from 'eslint-config-prettier/flat';

const eslintConfig = defineConfig([
  // Reglas recomendadas de Next para React/React Hooks/Web Vitals
  ...nextVitals,
  // Reglas específicas para TypeScript de Next
  ...nextTs,
  // Desactiva reglas de formato de ESLint en favor de Prettier
  prettier,
  // Alineado con ignores por defecto de eslint-config-next, pero explícitos
  globalIgnores(['.next/**', 'out/**', 'build/**', 'next-env.d.ts']),
]);

export default eslintConfig;
