# A Christmas Letter for Olin

A minimal, mobile-first digital Christmas letter built with clean HTML, CSS, and vanilla ES modules.

## Background Music

The Christmas background track is located at:

```text
assets/audio/christmas-music.m4a
```

The discreet **Music** button in the top-right corner loads and plays it on user tap (with no autoplay). To swap the track later, replace that file or update `AUDIO_PLACEHOLDER_PATH` in `scripts/music.js`.

## Running Locally

Serve the project over any local static HTTP server (required for ES modules), for example:

```bash
npx serve .
```

or with Node:

```bash
node -e "const http=require('http'),fs=require('fs'),path=require('path');const m={'.html':'text/html','.css':'text/css','.js':'application/javascript','.m4a':'audio/mp4','.mp3':'audio/mpeg','.txt':'text/plain'};http.createServer((q,s)=>{let p=path.join('.',q.url==='/'?'index.html':q.url.split('?')[0]);fs.readFile(p,(e,d)=>{if(e){s.writeHead(404);s.end();}else{s.writeHead(200,{'Content-Type':m[path.extname(p)]||'application/octet-stream'});s.end(d);}})}).listen(4173,()=>console.log('http://localhost:4173'));"
```
