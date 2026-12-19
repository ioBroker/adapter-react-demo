import { readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const DEMO_FILES_DIR = join(import.meta.dirname, 'public', 'files');
const VIRTUAL_ID = 'virtual:demo-files';
const RESOLVED_VIRTUAL_ID = `\0${VIRTUAL_ID}`;

/** Lists every file below public/files, so that the simulated server can answer readDir */
function listDemoFiles(dir) {
    const result = [];
    for (const name of readdirSync(dir)) {
        const full = join(dir, name);
        const stat = statSync(full);
        if (stat.isDirectory()) {
            result.push(...listDemoFiles(full));
        } else {
            result.push({
                path: relative(DEMO_FILES_DIR, full).split(sep).join('/'),
                size: stat.size,
                modifiedAt: Math.round(stat.mtimeMs),
            });
        }
    }
    return result;
}

/** Provides `virtual:demo-files`: the list of the files that the demo file browser shows */
function demoFiles() {
    return {
        name: 'demo-files',
        resolveId(id) {
            return id === VIRTUAL_ID ? RESOLVED_VIRTUAL_ID : undefined;
        },
        load(id) {
            if (id === RESOLVED_VIRTUAL_ID) {
                return `export default ${JSON.stringify(listDemoFiles(DEMO_FILES_DIR))};`;
            }
            return undefined;
        },
    };
}

export default defineConfig({
    // relative paths: the page is served from https://iobroker.github.io/adapter-react-demo/
    base: './',
    plugins: [react(), demoFiles()],
    server: {
        port: 3000,
    },
    build: {
        outDir: 'build',
        chunkSizeWarningLimit: 4000,
    },
});
