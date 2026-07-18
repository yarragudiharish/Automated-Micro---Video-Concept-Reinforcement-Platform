const https = require('https');
const fs = require('fs');
const path = require('path');

https.get('https://mixkit.co/free-stock-video/abstract/', (res) => {
  let data = '';
  res.on('data', d => data += d);
  res.on('end', () => {
    // Extract video URLs
    const regex = /https:\/\/assets\.mixkit\.co\/videos\/preview\/mixkit-[^"]+\.mp4/g;
    const matches = data.match(regex);
    if (matches && matches.length > 0) {
      let uniqueUrls = [...new Set(matches)];
      // Pick a random or specific index (e.g. index 3 to ensure it's abstract and different)
      const url = uniqueUrls[Math.min(3, uniqueUrls.length - 1)]; 
      console.log('Found video URL: ' + url);
      
      const filePath = path.join('c:/Users/munis/.gemini/antigravity/scratch/micro_video_learning/frontend/public', 'bg-video.mp4');
      const file = fs.createWriteStream(filePath);
      
      https.get(url, (response) => {
        response.pipe(file);
        file.on('finish', () => {
          file.close();
          console.log('Download complete!');
        });
      }).on('error', (err) => {
        fs.unlink(filePath, () => {});
        console.error('Error downloading video:', err.message);
      });
    } else {
      console.log('No video URL found in page.');
    }
  });
}).on('error', (e) => {
  console.error('Error fetching page:', e.message);
});
