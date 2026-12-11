import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: 'class',
  content: ['./app/**/*.{js,ts,jsx,tsx,mdx}', './components/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        safety: { red: '#dc2626', cyan: '#06b6d4', green: '#10b981' },
      },
    },
  },
  plugins: [],
}

export default config
