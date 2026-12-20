# Tarnwell Freight Group (demo)

A fictional freight forwarder: a scroll-driven three.js story (a container is lifted, trucked and shipped as you scroll) plus services, tracking, about and quote pages. Built as a sales demo by Joe Wotherspoon. Images made with Higgsfield.

The built site is served from `public/demos/tarnwell/` at https://joesp123-cyber.github.io/demos/tarnwell/

## Rebuild

```
npm install
python3 gen.py        # writes the 5 HTML pages
npx vite build        # outputs to dist/
rm -rf ../../public/demos/tarnwell && cp -r dist ../../public/demos/tarnwell
```
