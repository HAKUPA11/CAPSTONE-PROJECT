/** Tailwind is used for layout utilities (flex, grid, gap...).
 *  Colours and components live in src/styles/globals.css as CSS variables
 *  so light / dark / high-contrast themes switch in one place. */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: { extend: {} },
  plugins: [],
};
