/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./**/*.{js,ts,jsx,tsx}",
    ],
    darkMode: 'class',
    theme: {
        extend: {
            fontFamily: {
                sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
            },
            colors: {
                neon: {
                    blue: '#00f3ff',
                    green: '#0aff00',
                    purple: '#bd00ff',
                },
                dark: {
                    bg: '#050505',
                    card: '#0f1115',
                    hover: '#1a1d23',
                }
            },
            boxShadow: {
                'neon-blue': '0 0 10px rgba(0, 243, 255, 0.5), 0 0 20px rgba(0, 243, 255, 0.3)',
                'neon-green': '0 0 10px rgba(10, 255, 0, 0.5), 0 0 20px rgba(10, 255, 0, 0.3)',
            }
        },
    },
    plugins: [],
}
