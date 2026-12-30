# El detective lógico

**Juego de cartas para entrenar deducción natural.** Cada regla de inferencia es una carta y cada ejercicio, un monstruo. Eliges la carta, tocas las líneas y, si la jugada es correcta, el detective ataca. Gratis, sin cuentas y sin instalar nada.

**[▶ Jugar ahora](https://saibervid.github.io/detective-logico/)**

![Portada de El detective lógico](docs/portada.png)

| Combate | Suponer | Explicada con palabras |
| --- | --- | --- |
| ![Combate](docs/combate.png) | ![Hipótesis](docs/hipotesis.png) | ![Demostración explicada](docs/explicada.png) |

## Qué tiene

- **Tutorial:** una lección corta por carta, con las nueve reglas básicas y varios atajos (modus tollens, silogismos, De Morgan…).
- **Curso de hipótesis:** seis ejercicios guiados, una guía de cuándo suponer y un test rápido.
- **Arcade:** 44 combates en cinco zonas, de fácil a muy difícil, con jefes.
- **Ayudas que se pueden quitar:** se iluminan las cartas que puedes usar, el cuaderno dibuja lo que falta para cerrar cada caja y hay pistas en dos pasos.
- **Demostraciones explicadas con palabras** al ganar, y una solución modelo para comparar.
- **Crear:** escribe tu propio ejercicio. El juego comprueba antes que sea válido y, si no lo es, te da un contraejemplo.

## Notación

`P` premisa, `H` hipótesis, `It` iteración, `I` y `E` seguidas de la conectiva para introducir y eliminar (`I→`, `E∧`…), y `ED` para los equivalentes deductivos. Puede cambiar según el libro o el profesor.

## Privacidad

No pide datos, no usa cookies ni estadísticas y no se conecta a ningún sitio. El progreso se guarda solo en tu navegador.

## Para desarrollar

Es un único `index.html` sin dependencias, montado a partir de `src/`.

```bash
node build.js              # monta index.html
npm test                   # motor lógico: resuelve todos los niveles y prueba miles de jugadas al azar
npm install && npx playwright install chromium
npm run test:navegador     # juega todos los niveles en un navegador
```

| Archivo | Qué hace |
| --- | --- |
| `src/logic.js` | Fórmulas, reglas y buscador de demostraciones |
| `src/levels.js` | Lecciones y combates |
| `src/cards.js` | Textos de las cartas |
| `src/art.js` | Personajes y fondos en pixel art, dibujados por código |
| `src/ui.js` | Interfaz y combate |
| `src/music.js`, `src/sound.js` | Música y efectos, sintetizados |

Si añades texto con caracteres nuevos, ejecuta `python3 fuentes/recortar.py` (necesita `fonttools` y `brotli`).

## Créditos y licencia

Hecho por [SaiberVid](https://github.com/SaiberVid). El código tiene licencia [MIT](LICENSE).

La imagen de portada (Gemini), los retratos y las voces están generados con inteligencia artificial. La música, los monstruos y las cartas están hechos por código. Fuentes [DotGothic16](fuentes/OFL-DotGothic16.txt) y [Jersey 10](fuentes/OFL-Jersey10.txt), con licencia SIL OFL 1.1.

¿Has encontrado un fallo? [Cuéntalo aquí](https://github.com/SaiberVid/detective-logico/issues).
