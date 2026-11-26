// npm start: compiles the project in watch mode and serves it at http://localhost:8080
// (or the next free port). Browsers only load ES modules over http, not from file://.
// Set the PORT environment variable to use another port. Stop with Ctrl+C.
import fs from "fs";
import http from "http";
import path from "path";
import {spawn} from "child_process";
import {createRequire} from "module";
import {fileURLToPath} from "url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const CONTENT_TYPES = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".txt": "text/plain; charset=utf-8",
    ".png": "image/png",
    ".ico": "image/x-icon",
    ".svg": "image/svg+xml",
};

// run the project's own tsc (node_modules/typescript) with node, so no shell or npx is needed
const tscPackage = createRequire(import.meta.url).resolve("typescript/package.json");
const tsc = spawn(process.execPath, [path.join(path.dirname(tscPackage), "bin", "tsc"), "--watch", "--preserveWatchOutput"], {
    cwd: ROOT,
    stdio: "inherit",
});

const server = http.createServer((request, response) => {
    const urlPath = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
    let file = path.resolve(ROOT, "." + urlPath);
    if (file !== ROOT && !file.startsWith(ROOT + path.sep)) {
        response.writeHead(403).end();
        return;
    }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
        file = path.join(file, "index.html");
    }
    fs.readFile(file, (error, data) => {
        if (error) {
            response.writeHead(404, {"Content-Type": "text/plain; charset=utf-8"}).end(`Not found: ${urlPath}`);
            return;
        }
        response.writeHead(200, {
            "Content-Type": CONTENT_TYPES[path.extname(file).toLowerCase()] || "application/octet-stream",
            "Cache-Control": "no-store", // always load the latest compiled files
        }).end(data);
    });
});

function listen(port) {
    server.once("error", error => {
        if (error.code === "EADDRINUSE" && port < 8100) {
            listen(port + 1);
        } else {
            throw error;
        }
    });
    server.listen(port, "127.0.0.1", () => console.log(`Serving the project at http://localhost:${port}/`));
}

listen(Number(process.env.PORT) || 8080);

function stop() {
    tsc.kill();
    server.close();
    process.exit();
}
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
