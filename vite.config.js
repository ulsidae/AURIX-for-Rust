import { defineConfig } from "vite";

export default defineConfig({
    root: ".",

    server: {
        host: "127.0.0.1",
        port: 5173,
        strictPort: true,

        watch: {
            ignored: [
                "**/src-tauri/**",
                "**/target/**",
                "**/.git/**",
                "**/node_modules/**",
            ],
        },
    },

    build: {
        outDir: "dist",
        emptyOutDir: true,
    },
});