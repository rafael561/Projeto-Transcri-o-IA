module.exports = {
  plugins: {
    // Tailwind CSS plugin
    tailwindcss: {},
    
    // Autoprefixer for vendor prefixes
    autoprefixer: {},
    
    // PostCSS Import for @import statements
    'postcss-import': {},
    
    // PostCSS Nested for nested CSS rules
    'postcss-nested': {},
    
    // PostCSS Custom Properties for CSS variables
    'postcss-custom-properties': {
      preserve: false,
    },
    
    // PostCSS Calc for calc() optimization
    'postcss-calc': {},
    
    // Only add optimization plugins in production
    ...(process.env.NODE_ENV === 'production' && {
      // CSS Nano for minification
      cssnano: {
        preset: [
          'default',
          {
            discardComments: {
              removeAll: true,
            },
            normalizeWhitespace: true,
            colormin: true,
            convertValues: true,
            discardDuplicates: true,
            discardEmpty: true,
            mergeRules: true,
            minifyFontValues: true,
            minifyParams: true,
            minifySelectors: true,
            normalizeCharset: true,
            normalizeDisplayValues: true,
            normalizePositions: true,
            normalizeRepeatStyle: true,
            normalizeTimingFunctions: true,
            normalizeUnicode: true,
            normalizeUrl: true,
            orderedValues: true,
            reduceIdents: true,
            reduceInitial: true,
            reduceTransforms: true,
            svgo: true,
            uniqueSelectors: true,
          },
        ],
      },
      
      // PurgeCSS for unused CSS removal
      '@fullhuman/postcss-purgecss': {
        content: [
          './src/**/*.{js,jsx,ts,tsx}',
          './public/index.html',
        ],
        defaultExtractor: content => content.match(/[\w-/:]+(?<!:)/g) || [],
        safelist: [
          // Preserve these classes
          'html',
          'body',
          /^__next$/,
          /^nprogress/,
          /^react-hot-toast/,
          // Dynamic classes that might be missed
          /^bg-/,
          /^text-/,
          /^border-/,
          /^hover:/,
          /^focus:/,
          /^active:/,
          /^disabled:/,
          // Animation classes
          /^animate-/,
          /^transition-/,
          // Grid and flex classes
          /^grid-/,
          /^flex-/,
          /^space-/,
          /^gap-/,
          // Responsive prefixes
          /^sm:/,
          /^md:/,
          /^lg:/,
          /^xl:/,
          /^2xl:/,
        ],
      },
    }),
  },
};
