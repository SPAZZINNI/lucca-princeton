
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const target = path.resolve(root, 'public');
if (target !== path.join(root, 'public') || path.dirname(target) !== root) throw new Error('Destino de build inválido.');
fs.rmSync(target, { recursive: true, force: true });
fs.mkdirSync(target);
// Only explicitly approved website assets enter the static deployment.
const files = ['index.html','cadastro-confirmado.html','site.js','portfolio.js','opening.js','opening-film.js','gallery.js','news-signup.js','trajectory.js','content-feed.js','portfolio.css','art-direction.css','floating-support.css','news-signup.css'];
for (const file of files) fs.copyFileSync(path.join(root,file),path.join(target,file));
fs.mkdirSync(path.join(target,'site-cinematografico'));
for (const file of ['index.html','styles.css','app.js']) fs.copyFileSync(path.join(root,'site-cinematografico',file),path.join(target,'site-cinematografico',file));
for (const dir of ['media','site-cinematografico/media']) fs.cpSync(path.join(root,dir),path.join(target,dir),{ recursive:true, dereference:false, filter:source=>!fs.lstatSync(source).isSymbolicLink() });
console.log('Build público gerado. APIs e bibliotecas permanecem fora dos arquivos estáticos.');

fs.mkdirSync(path.join(target,'admin'));
for(const file of ['index.html','styles.css'])fs.copyFileSync(path.join(root,'admin',file),path.join(target,'admin',file));
require('esbuild').buildSync({entryPoints:[path.join(root,'admin/src.js')],bundle:true,minify:true,outfile:path.join(target,'admin/app.js'),platform:'browser',target:'es2022'});
const assets=[];
function list(dir){for(const entry of fs.readdirSync(path.join(target,dir),{withFileTypes:true})){const rel=dir+'/'+entry.name;if(entry.isDirectory())list(rel);else if(/\.(mp4|jpg|jpeg|png|webp)$/i.test(rel))assets.push('/'+rel);}}
list('media');list('site-cinematografico/media');
fs.writeFileSync(path.join(target,'admin/media.json'),JSON.stringify(assets.sort()));
