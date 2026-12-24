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
const call = (method, body) => new Promise((resolve, reject) => {
    const req = http.request('http://127.0.0.1:2000/api/v2/packages', {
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

    const available = await call('GET');
    if (!wanted.length) {
        for (const [name, size] of Object.entries(PACKAGES)) {
            const installed = available.some((p) => p.language === name && p.installed);
            console.log(`${name}: ${installed ? 'installed' : `about ${size} MB`}`);
        }
        return;
    }
    await Promise.all(wanted.map(async (language) => {
        if (available.some((p) => p.language === language && p.installed)) {
            return console.log(`${language}: already installed`);
        }
        console.log(`${language}: downloading...`);
        try {
            const { version } = await call('POST', { language, version: '*' });
            console.log(`${language}: installed ${version}`);
        } catch (error) {
            console.error(`${language}: failed, ${error.message}`);
            process.exitCode = 1;
        }
    }));
})().catch((error) => {
    console.error(error.code === 'ECONNREFUSED' ? 'Could not reach Piston. Is it running?' : error.message);
    process.exitCode = 1;
});
