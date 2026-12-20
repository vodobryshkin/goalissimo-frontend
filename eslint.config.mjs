import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTypeScript from 'eslint-config-next/typescript'

const layers = ['app', 'views', 'widgets', 'features', 'entities', 'shared']

const layerRules = layers.slice(1).map((layer, index) => {
  const forbidden = layers.slice(0, index + 2).flatMap(name => [`@/${name}`, `@/${name}/**`])

  return {
    name: `goalissimo/${layer}`,
    files: [`src/${layer}/**/*.{ts,tsx}`],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [{
          group: forbidden,
          message: 'Импортируй через @/ только нижние слои. Внутри модуля используй относительный путь.',
        }],
      }],
    },
  }
})

export default defineConfig([
  ...nextVitals,
  ...nextTypeScript,
  globalIgnores(['.next/**', 'out/**', 'build/**', 'coverage/**', 'next-env.d.ts']),
  {
    name: 'goalissimo/typescript',
    files: ['**/*.{ts,tsx}'],
    rules: {
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unused-vars': 'error',
      'no-console': ['error', { allow: ['warn', 'error'] }],
      'prefer-const': 'error',
    },
  },
  ...layerRules,
])
