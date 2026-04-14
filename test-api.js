const http = require('http');
const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'test_skin.png');
const fileBuffer = fs.readFileSync(filePath);

const boundary = '----WebKitFormBoundary7MA4YWxkTrZu0gW';
const header = `--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="test_skin.png"\r\nContent-Type: image/png\r\n\r\n`;
const footer = `\r\n--${boundary}--\r\n`;

const body = Buffer.concat([
  Buffer.from(header),
  fileBuffer,
  Buffer.from(footer)
]);

const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/api/analyze-skin',
  method: 'POST',
  headers: {
    'Content-Type': `multipart/form-data; boundary=${boundary}`,
    'Content-Length': body.length
  }
};

const req = http.request(options, (res) => {
  let data = '';
  res.on('data', (chunk) => data += chunk);
  res.on('end', () => {
    console.log('Response Status:', res.statusCode);
    console.log('Response Data:', data);
  });
});

req.on('error', (e) => {
  console.error(`Problem with request: ${e.message}`);
});

req.write(body);
req.end();
