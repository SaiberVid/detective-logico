# Recorta las fuentes a los caracteres que usa el juego (hace falta fonttools y brotli)
import glob,subprocess,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
t=''.join(open(x).read() for x in glob.glob('../src/*.js'))+open('../build.js').read()+''.join(map(chr,range(32,127)))+'áéíóúüñÁÉÍÓÚÜÑ¿¡«»·…–—✕★✦♥♪✓‹›'
open('texto.txt','w').write(''.join(sorted(set(t))))
for f in('DotGothic16','Jersey10'):subprocess.run(['pyftsubset',f+'.ttf','--text-file=texto.txt','--flavor=woff2','--output-file='+f+'.woff2','--layout-features=*'],check=True)
