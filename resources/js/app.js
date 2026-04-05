import './bootstrap';
import '../css/app.css';

import { createApp, h }        from 'vue';
import { createInertiaApp }    from '@inertiajs/vue3';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';

/*
|--------------------------------------------------------------------------
| Inertia App Bootstrap
|--------------------------------------------------------------------------
| createInertiaApp replaces the standard Vue createApp call.
| It intercepts all Inertia navigations and swaps Vue page components
| without full page reloads — no Vue Router needed.
|--------------------------------------------------------------------------
*/
createInertiaApp({
    title: (title) => `${title} — Pomo`,

    // Dynamically import page components from resources/js/Pages/
    resolve: (name) =>
        resolvePageComponent(
            `./Pages/${name}.vue`,
            import.meta.glob('./Pages/**/*.vue'),
        ),

    setup({ el, App, props, plugin }) {
        return createApp({ render: () => h(App, props) })
            .use(plugin)
            .mount(el);
    },

    // Inertia progress bar (shown during server round-trips)
    progress: {
        color: '#E8623A',
        showSpinner: false,
    },
});
