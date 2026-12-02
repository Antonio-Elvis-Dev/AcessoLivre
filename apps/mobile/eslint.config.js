// Lint do app: regras do Expo + regras de acessibilidade (RNF04, WCAG 2.2 AA).
const { defineConfig } = require('eslint/config')
const expoConfig = require('eslint-config-expo/flat')
const a11y = require('eslint-plugin-react-native-a11y')

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*', 'node_modules/*', '.expo/*'],
  },
  {
    files: ['**/*.{ts,tsx,js,jsx}'],
    plugins: { 'react-native-a11y': a11y },
    rules: {
      // Todas as regras do plugin, como erro: a acessibilidade não é opcional neste app.
      ...Object.fromEntries(
        Object.keys(a11y.rules).map((rule) => [`react-native-a11y/${rule}`, 'error']),
      ),
    },
  },
])
