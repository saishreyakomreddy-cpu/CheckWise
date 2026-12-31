/** @type {import('tailwindcss').Config} */
export const content = [
  "./src/**/*.{js,jsx,ts,tsx}", // Include all components and pages
];
export const theme = {
  extend: {
    fontFamily: {
      sans: ["Cobbler Sans Medium", "sans-serif"], // Add your custom font
    },
  },
};
export const plugins = [];
