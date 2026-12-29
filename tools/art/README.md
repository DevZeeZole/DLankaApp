# 3D pictures

**Not used on the website any more.** The finished pictures are kept in `pictures/`, for example for social media or print.

`art.js` describes every picture with simple shapes (three.js).

To change a picture or a colour, edit `art.js`, then in this folder (needs Chrome and ffmpeg):

```
npm install --no-save three@0.170 esbuild
npx esbuild art.js --bundle --outfile=out/bundle.js
node render.mjs point-of-sale        (or no name, for all of them)
ffmpeg -y -i out/point-of-sale.png -c:v libwebp -quality 74 pictures/point-of-sale.webp
```
