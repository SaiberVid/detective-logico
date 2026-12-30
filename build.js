const crypto=require('crypto'),fs=require('fs'),r=f=>fs.readFileSync('src/'+f,'utf8');
const juego=`{
${['logic.js','levels.js','cards.js','art.js'].map(r).join('\n')}
const VOZ=${fs.readFileSync('voz.json','utf8').replace(/", "/g,'",\n"')};
const PORTADA='data:image/webp;base64,${fs.readFileSync('arte/lamina.webp').toString('base64')}';
const RETRATO={${['ataque','hipotesis','especial'].map(n=>n+":'data:image/webp;base64,"+fs.readFileSync('arte/'+n+'.webp').toString('base64')+"'").join(',\n')}};
${r('sound.js')}
${r('music.js')}
${r('portada.js')}
${r('ui.js')}
}`;
// Política de seguridad: solo se ejecuta este script (por su huella) y la página no puede conectarse a ningún sitio.
// SIN_CSP=1 la omite para alojamientos que añaden sus propios scripts.
const huella=crypto.createHash('sha256').update(juego).digest('base64');
const csp=process.env.SIN_CSP?'':`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-${huella}'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; base-uri 'none'; form-action 'none'">\n<meta name="referrer" content="no-referrer">\n`;
const html=`<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8">
${csp}<title>El detective lógico</title>
<meta name="claude:search" content="Juego de cartas en pixel art para practicar deducción natural de lógica de enunciados. Cada regla de inferencia es una carta y cada ejercicio un monstruo: un detective lanza las cartas gritando su nombre en japonés. Se abre con una pantalla de título de estilo 16 bits. Tiene tutorial por carta, modo arcade con jefes, álbum de cartas y creador de ejercicios. Recuerda a los juegos de cartas coleccionables y a los castillos con monstruos.">
<meta name="description" content="Juego de cartas para entrenar deducción natural: cada regla es una carta y cada ejercicio, un monstruo.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
/* Fuentes DotGothic16 (The DotGothic16 Project Authors) y Jersey 10 (The Soft Type Project Authors), licencia SIL Open Font License 1.1, recortadas a los caracteres del juego */
${[['DotGothic16','DotGothic16'],['Jersey 10','Jersey10']].map(([n,f])=>"@font-face{font-family:'"+n+"';font-display:swap;src:url(data:font/woff2;base64,"+fs.readFileSync('fuentes/'+f+'.woff2').toString('base64')+") format('woff2')}").join('\n')}
${r('style.css')}</style></head><body>
<div id="app"></div><div id="dlg" hidden></div>
<script>${juego}</script></body></html>`;
fs.writeFileSync('index.html',html);
