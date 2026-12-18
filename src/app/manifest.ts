import type { MetadataRoute } from 'next';

// lets phones install Fortis to the home screen with its own icon
export default function manifest(): MetadataRoute.Manifest {
    return {
        name: 'Fortis',
        short_name: 'Fortis',
        description: 'Plan your training, log every set, lift with your crew.',
        start_url: '/',
        display: 'standalone',
        background_color: '#0f1117',
        theme_color: '#0f1117',
        icons: [
            { src: '/brand/icon-192.png', sizes: '192x192', type: 'image/png' },
            { src: '/brand/icon-512.png', sizes: '512x512', type: 'image/png' },
        ],
    };
}
