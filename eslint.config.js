/**
 * Lint rules. They catch mistakes TypeScript doesn't, such as broken hooks
 * and code that would let outside data run as a script.
 */
import reactHooks from 'eslint-plugin-react-hooks'
import tseslint from 'typescript-eslint'

export default tseslint.config(
  { ignores: ['dist', 'node_modules'] },
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    plugins: { 'react-hooks': reactHooks },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'error',

      // Attack: script injection (XSS). These would run text from outside as code.
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
      'no-script-url': 'error',
      'no-restricted-syntax': [
        'error',
        {
          selector: 'JSXAttribute[name.name="dangerouslySetInnerHTML"]',
          message: 'Render text through React instead: raw HTML can run scripts.',
        },
        {
          selector: 'MemberExpression[property.name=/^(innerHTML|outerHTML|insertAdjacentHTML)$/]',
          message: 'Render text through React instead: raw HTML can run scripts.',
        },
      ],

      // Attack: token theft. Anything in browser storage can be read by an injected script.
      'no-restricted-globals': [
        'error',
        { name: 'localStorage', message: 'Keep session data in memory. See docs/SECURITY.md.' },
        { name: 'sessionStorage', message: 'Keep session data in memory. See docs/SECURITY.md.' },
      ],
    },
  },
  {
    // Tests check that storage stays empty and that dangerous addresses are refused.
    files: ['src/test/**'],
    rules: { 'no-restricted-globals': 'off', 'no-script-url': 'off' },
  },
)
