import { defineConfig } from 'vite';
import laravel          from 'laravel-vite-plugin';
import vue              from '@vitejs/plugin-vue';

export default defineConfig({
    plugins: [
        laravel({
            input: ['resources/css/app.css', 'resources/js/app.js'],
            refresh: true,  // hot-reload Blade/Inertia on file save
        }),
        vue({
            template: {
                transformAssetUrls: {
                    base: null,
                    includeAbsolute: false,
                },
            },
        }),
    ],

    resolve: {
        alias: {
            // '@/' maps to resources/js/ — used in all import statements
            '@': '/resources/js',
        },
    },
});
