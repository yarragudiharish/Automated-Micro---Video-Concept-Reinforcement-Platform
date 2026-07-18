const http = require('http');

const data = JSON.stringify({
  text: 'यह एक परीक्षण है',
  lang: 'hi'
});

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/videos/tts',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length
  }
};

const req = http.request(options, res => {
  console.log(`statusCode: ${res.statusCode}`);
  res.on('data', d => {
    process.stdout.write(d.length + ' bytes received\n');
  });
});

req.on('error', error => {
  console.error(error);
});

req.write(data);
req.end();
