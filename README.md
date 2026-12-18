# Portugalete 1900

Explora Portugalete como una gaviota. Puedes detenerte junto a un mirador del Casco Viejo, volar de lado bajo el Puente Bizkaia o planear a lo largo de la ría. La guía de campo guarda en tu navegador cuáles de los veintitrés lugares has visitado y te permite empezar un vuelo cerca de cualquiera de ellos.

![Una gaviota se acerca al Puente Bizkaia desde el mar](dist/flight.jpg)

## Cómo jugar en tu equipo

Desde la raíz del repositorio, inicia un servidor de archivos estáticos con Python 3.

```sh
python3 -m http.server 8000 --directory dist
```

Abre [localhost:8000](http://localhost:8000). En `dist/` están los módulos del juego, las fuentes, las texturas y la biblioteca Three.js. Puedes jugar sin instalar paquetes ni compilar el código. Para publicar el juego en otro servidor, usa ese directorio como raíz del sitio.

Para seguir el tren ría arriba, empieza en la [estación de Portugalete](https://portugalete-zeta.vercel.app/?view=estacion). También puedes volar directamente a [La Benedicta](https://portugalete-zeta.vercel.app/?view=benedicta), donde el ferrocarril minero cruza sobre la vía de viajeros. Para ver la descarga, vuela a los [cargaderos de mineral](https://portugalete-zeta.vercel.app/?view=cargaderos). Cuando el operario levanta la bandera, se abre la compuerta y el mineral baja por la rampa hasta la gabarra.

Para cargar el [vapor de La Benedicta](https://portugalete-zeta.vercel.app/?view=vapor), elige «Alzar el vuelo» y pulsa **E** o toca «Cargar mineral». El porcentaje indica cuánto se ha llenado la bodega desde que cayó la primera piedra. Para volver a empezar con la bodega vacía, toca «Repetir carga».

## Controles de vuelo

En el móvil, toca **?** antes de empezar o durante la pausa para consultar los controles del modo elegido. Toca la velocidad para abrir la barra de ajuste.

### Vuelo libre

Es el modo inicial. Al soltar los controles, la gaviota se detiene. Puedes mirar en cualquier dirección sin cambiar de altura. Para pasar por encima de un tejado, sube antes de avanzar.

Para aterrizar, mantén pulsada Mayús o la flecha de bajada sobre una calle, la playa o el paseo. La gaviota pliega las alas y camina con los mismos controles de movimiento. Pulsa Espacio o la flecha de subida para despegar. Sobre el agua se queda en el aire.

| Acción | Teclado y ratón | Pantalla táctil |
| --- | --- | --- |
| Avanzar, retroceder o desplazarse de lado | W / S y A / D | Usa la palanca izquierda o arrastra en la mitad izquierda |
| Mirar alrededor | Arrastra el ratón o usa las flechas | Usa la palanca del ojo para girar sin soltar o arrastra en la mitad derecha |
| Subir o bajar | Espacio / Mayús | Mantén pulsada la flecha correspondiente |

### Planeo

La gaviota avanza sola y gana altura para esquivar obstáculos.

| Acción | Teclado | Pantalla táctil |
| --- | --- | --- |
| Girar a la izquierda o a la derecha | ← / → o A / D | Mueve la palanca izquierda hacia un lado |
| Subir o bajar | ↑ / ↓ o W / S | Mueve la palanca izquierda hacia arriba o abajo |
| Aletear para ganar velocidad | Mantén pulsada la barra espaciadora | Mantén pulsado el botón de las alas |

### Controles comunes

La barra permite elegir entre 0 y 86 km/h. En vuelo libre indica la velocidad máxima. En planeo marca la velocidad de crucero, que puede variar al subir, bajar o aletear. El indicador junto a la altura muestra la velocidad real. Cada modo recuerda su propio ajuste durante la partida.

Para observar un lugar sin moverte, pulsa **0** o lleva la barra al extremo izquierdo. Puedes mirar alrededor con las flechas o arrastrando el ratón o el dedo. Pulsa **0** otra vez o toca «Seguir» para recuperar la velocidad anterior.

Cuando estés en reposo, centra la vista en el edificio y usa la rueda del ratón, las teclas **Z** y **X** o las lupas para acercar y alejar la imagen hasta 8×. En una pantalla táctil también puedes separar o juntar dos dedos. Toca el número entre las lupas para volver a 1×. El zoom se restablece al moverte.

| Acción | Teclado | Pantalla táctil |
| --- | --- | --- |
| Ajustar la velocidad | Teclas − y + (1 km/h por pulsación) o rueda del ratón en movimiento | Arrastra la barra o toca − y + |
| Acercar o alejar la vista en reposo | Rueda del ratón o Z y X | Separa o junta dos dedos, o toca las lupas |
| Detenerse y recuperar la velocidad anterior | 0 | Toca la velocidad y pulsa ■ para parar. Toca «Seguir» para reanudar |
| Alternar entre vuelo libre y planeo | F | Toca «Planear» o «Frenar» |
| Pausar el vuelo | Esc o P | Toca el botón de pausa |
| Reiniciar el vuelo | R | Pausa el vuelo y toca el botón de reinicio |

El renderizador WebGL 2 utiliza reflejos planos, mapas de sombras e iluminación atmosférica. La versión que usa la CPU reduce la resolución durante el vuelo para que los controles respondan con rapidez. Para probarla, abre [localhost:8000/#software](http://localhost:8000/#software) y recarga la página.

## Módulos de la escena

- `flight.js` gestiona los controles, la cámara, el mapa, la guía de campo y las maniobras para evitar obstáculos.
- `terrain.js`, `town.js` y `landmarks.js` generan el relieve, las calles, las terrazas y los edificios.
- `bridge.js`, `harbour.js`, `pier.js` y `fishing.js` modelan el puente, los muelles y las embarcaciones.
- `gull.js` modela y anima la gaviota. `sky.js` y `software.js` dibujan la misma escena con técnicas distintas.

## Alcance histórico

El juego recrea la ribera de Portugalete hacia 1900. El Muelle de Hierro es más corto que el original. El relieve, la distancia entre calles, las dimensiones de los edificios, los colores y la actividad cotidiana son aproximados. La guía de campo enlaza a fotografías de época, estudios de arquitectura y la historia técnica del puente. Las [notas sobre la reconstrucción](docs/portugalete-1900.md) detallan las fuentes y las decisiones tomadas en cada zona.

La [panorámica del cielo](https://polyhaven.com/a/evening_road_01_puresky) procede de Poly Haven. Las licencias de Three.js, DM Sans y Fraunces se incluyen junto a los archivos correspondientes.
