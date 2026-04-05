/** @type {import('tailwindcss').Config} */
export default {
    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        // Inertia: scan all Vue pages and components
        './resources/js/**/*.vue',
        './resources/js/**/*.js',
    ],

    theme: {
        extend: {
            fontFamily: {
                // 'font-sans' → Plus Jakarta Sans (UI text)
                sans:    ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
                // 'font-display' → DM Serif Display (timer digits, headings)
                display: ['"DM Serif Display"', 'ui-serif', 'Georgia', 'serif'],
            },
            borderWidth: {
                0.5: '0.5px',
            },
            opacity: {
                4:  '0.04',
                7:  '0.07',
                8:  '0.08',
                15: '0.15',
            },
        },
    },

    plugins: [],
};
