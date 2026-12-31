// Installs languages into Piston, after "docker compose up -d". Name the ones you want:
//   node install-languages.js python java
// Run it without names to see each language's download size.
const http = require('http');

// Approximate download sizes in MB
const PACKAGES = {
    bash: 5,
    node: 45, // JavaScript
    go: 123,
    java: 186,
    python: 221,
    gcc: 690 // C and C++
};

// Uses http instead of fetch because fetch gives up after 5 minutes,
// and Piston only answers once a download has finished.
const call = (method, path, body) => new Promise((resolve, reject) => {
    const req = http.request(`http://127.0.0.1:2000/api/v2/${path}`, {
        method, headers: { 'Content-Type': 'application/json' }
    }, (res) => {
        let text = '';
        res.on('data', (part) => { text += part; });
        res.on('error', reject);
        res.on('end', () => {
            if (res.statusCode !== 200) return reject(new Error(`${res.statusCode} ${text}`));
            try { resolve(JSON.parse(text)); } catch (error) { reject(error); }
        });
    });
    req.on('error', reject);
    req.end(body && JSON.stringify(body));
});

(async () => {
    const wanted = process.argv.slice(2);
    const unknown = wanted.filter((name) => !Object.hasOwn(PACKAGES, name));
    if (unknown.length) throw new Error(`Unknown language: ${unknown.join(', ')}`);

    // Reads what is installed from "runtimes", which works offline. Piston's own
    // package list needs GitHub, and Piston crashes when it can't be reached.
    const runtimes = (await call('GET', 'runtimes')).map((r) => r.runtime || r.language);
    const isInstalled = (name) => runtimes.includes(name);
    if (!wanted.length) {
        for (const [name, size] of Object.entries(PACKAGES)) {
            console.log(`${name}: ${isInstalled(name) ? 'installed' : `about ${size} MB`}`);
        }
        return;
    }
    await Promise.all(wanted.map(async (language) => {
        if (isInstalled(language)) {
            return console.log(`${language}: already installed`);
        }
        console.log(`${language}: downloading...`);
        try {
            const { version } = await call('POST', 'packages', { language, version: '*' });
            console.log(`${language}: installed ${version}`);
        } catch (error) {
            const reason = error.code === 'ECONNRESET' ? 'the connection to GitHub was lost, try again' : error.message;
            console.error(`${language}: failed, ${reason}`);
            process.exitCode = 1;
        }
    }));
})().catch((error) => {
    console.error(error.code === 'ECONNREFUSED' ? 'Could not reach Piston. Is it running?' : error.message);
    process.exitCode = 1;
});
