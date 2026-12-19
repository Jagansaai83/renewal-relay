import js from "@eslint/js";
export default [
  {
    ignores: [
      "node_modules/**",
      "test-results/**",
      "playwright-report/**",
      ".lighthouseci/**",
    ],
  },
  js.configs.recommended,
  {
    files: ["**/*.mjs", "**/*.cjs", "**/*.js"],
    languageOptions: {
      ecmaVersion: "latest",
      globals: {
        console: "readonly",
        document: "readonly",
        window: "readonly",
        location: "readonly",
        confirm: "readonly",
        matchMedia: "readonly",
        URL: "readonly",
        Blob: "readonly",
        AbortSignal: "readonly",
        AbortController: "readonly",
        TextDecoder: "readonly",
        setTimeout: "readonly",
        clearTimeout: "readonly",
        fetch: "readonly",
        Response: "readonly",
        structuredClone: "readonly",
        process: "readonly",
        require: "readonly",
        __dirname: "readonly",
        performance: "readonly",
        Buffer: "readonly",
      },
    },
  },
];
