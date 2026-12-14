# Filibus Chartres

Próximos autobuses, retrasos y vehículos de la red Filibus (Chartres, Francia), leídos del feed abierto en tiempo real de la red. Sin cuenta ni clave de API: el servicio se alcanza a través de la nube.

## Instalación

1. En Gladys, abre **Integraciones** y luego la tienda de integraciones externas.
2. Busca **Filibus Chartres** y haz clic en **Instalar**.
3. Espera a que arranque el contenedor: la integración aparece en la lista.

## Configuración

- **Parada vigilada**: el `stop_id` GTFS de tu parada (ver `stops.txt` en los [datos abiertos de Filibus](https://transport.data.gouv.fr/datasets/reseau-filibus)), p. ej. `0:FRICH2A`. Opcional.
- **Filtro de línea**: solo cuenta los vehículos de una línea (`A`, `2`...). Opcional.
- **Umbral de llegada** y **Umbral de retraso**: minutos usados por los disparadores de escena.
- **Intervalo de actualización**: frecuencia de lectura del feed (mínimo un minuto).

El botón **Probar el feed de Filibus** comprueba que el feed responde.

## Uso

La integración crea un dispositivo, **Filibus Chartres**, con tres sensores: vehículos en servicio, retraso medio (minutos) y minutos hasta el próximo autobús en la parada vigilada. Añádelos a tus paneles.

## Escenas y paneles

- Disparadores: **Autobús llegando** (próximo autobús dentro del umbral, variables `stop` y `minutes`) y **Red con retraso** (el retraso medio alcanza el umbral, variable `delay`). Cada uno salta una vez cuando empieza la condición.
- Acción: **Actualizar los datos de Filibus** lee el feed ahora y devuelve `vehicles`, `average_delay` y `next_arrival` (-1 si ningún autobús va hacia la parada).
- Widget: **Red Filibus** muestra los tres valores, la parada y la línea vigiladas, y un botón de actualización.

## Ayuda

¿Una pregunta o un problema? Pregunta en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abre una incidencia en el [repositorio de GitHub](https://github.com/gboulvin/gladys-filibus-chartres/issues).
