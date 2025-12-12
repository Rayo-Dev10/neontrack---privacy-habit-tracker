import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
    appId: 'com.behavior.coltrack.app',
    appName: 'NeonTrack',
    webDir: 'dist',
    server: {
        // No URL configured - fully offline mode
    },
    android: {
        // Android-specific settings
        allowMixedContent: false, // Enforce HTTPS (though offline, good practice)
    }
};

export default config;
