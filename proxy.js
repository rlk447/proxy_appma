const https = require('https');
const http = require('http');

const PORT = process.env.PORT || 3000;
const APPMAX_TOKEN = process.env.APPMAX_TOKEN || '62F59E61-B81F1321-C3193B54-FD173C42';

const server = http.createServer((req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }

    if (req.method !== 'POST' || req.url !== '/pix') {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: false, error: 'Not found' }));
        return;
    }

    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
        const options = {
            hostname: 'api.appmax.com.br',
            path: '/api/v3/payment',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': APPMAX_TOKEN,
                'Content-Length': Buffer.byteLength(body),
            }
        };

        const appmaxReq = https.request(options, (appmaxRes) => {
            let data = '';
            appmaxRes.on('data', chunk => data += chunk);
            appmaxRes.on('end', () => {
                res.writeHead(appmaxRes.statusCode, { 'Content-Type': 'application/json' });
                res.end(data);
            });
        });

        appmaxReq.on('error', (e) => {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ ok: false, error: e.message }));
        });

        appmaxReq.write(body);
        appmaxReq.end();
    });
});

server.listen(PORT, () => {
    console.log(`Proxy rodando na porta ${PORT}`);
});
