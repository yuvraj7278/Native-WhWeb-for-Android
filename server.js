// Run: npm install express http-proxy-middleware
const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Desktop Chrome User-Agent so WhatsApp serves the full Web client instead of mobile landing page
const DESKTOP_UA =
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

// Serve PWA static files (index.html, manifest.json, sw.js)
app.use(express.static(path.join(__dirname)));

// Reverse proxy for WhatsApp Web that removes frame-blocking security headers
app.use(
  '/wa-proxy',
  createProxyMiddleware({
    target: 'https://web.whatsapp.com',
    changeOrigin: true,
    ws: true, // Enable WebSockets for real-time WhatsApp message sync
    pathRewrite: { '^/wa-proxy': '' },
    on: {
      proxyReq: (proxyReq) => {
        proxyReq.setHeader('User-Agent', DESKTOP_UA);
        proxyReq.setHeader('Origin', 'https://web.whatsapp.com');
        proxyReq.setHeader('Referer', 'https://web.whatsapp.com/');
      },
      proxyRes: (proxyRes) => {
        // Strip headers that prevent iframe embedding
        delete proxyRes.headers['x-frame-options'];
        delete proxyRes.headers['content-security-policy'];
        delete proxyRes.headers['content-security-policy-report-only'];
      }
    }
  })
);

app.listen(PORT, () => {
  console.log(`WA Desktop PWA running at http://localhost:${PORT}`);
});