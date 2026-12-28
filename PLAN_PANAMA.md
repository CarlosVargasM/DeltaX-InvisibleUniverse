# DeltaX Invisible Universe — Panamá 2027

Objetivo: demostración e investigación no comercial. La experiencia debe funcionar sin internet durante el evento; no debe presentar animaciones ni datos simulados como mediciones científicas.

## Inventario

| Módulo | Estado inicial | Próxima validación |
|---|---|---|
| Radar360 | Prototipo: parser LD, visualización polar y CSV | Hardware real LD06/LD19/STL-19P; confirmar modelo y velocidad |
| ParticleUniverse | Prototipo: árbol, CO₂ y planeta animados; entrada del cursor o proximidad | Prueba presencial y calibración de interacción |
| InteractiveTouch | Planificado | Plano de detección, calibración de pantalla y seguimiento estable de múltiples zonas |
| Scan3D | Implementado (experimental): visor WebGL, USB, pose fija/inercial y WebXR; CSV/PLY/JSON | Montaje rígido, calibración, captura física, ARCore y comparación de precisión |
| ForestVision | Planificado | Diámetro de tronco con referencia física y error de medición; 3D, altura y volumen requieren otros datos |
| DigitalEarth | Planificado | CesiumJS/Giro3D y datos predescargados autorizados de Panamá; coordenadas y procedencia |
| Nature4D | Planificado | Nubes de puntos fechadas y alineadas; análisis de cambios no simulado |
| ProjectionMapping | Planificado | Validación con proyector y calibración de superficies |
| LiveSensors | Planificado | Integración de CO₂ y otros sensores con unidades y calidad |
| ExhibitionMode | Prototipo: cuatro escenas, ciclo automático, pantalla completa | Rendimiento, operación continua y recuperación tras desconexión |

## Referencias externas (sin incorporar código en esta versión)
- https://github.com/MML0/LiDAR-Touch-Tracking — MIT; referencia D800, adaptar controlador.
- https://github.com/zkmkarlsruhe/lidar — BSD simplificada; interacción en museos.
- https://github.com/PiLiDAR/PiLiDAR — CC BY-NC-SA 4.0; revisar obligaciones antes de reutilizar código y hardware.
- https://github.com/mrdoob/three.js — MIT; gráficos.
- https://github.com/isl-org/Open3D — MIT; geometría y registro.
- https://github.com/potree/potree — licencia tipo BSD, revisar dependencias.
- https://github.com/CesiumGS/cesium — Apache-2.0; globo.
- https://github.com/rerun-io/rerun — Apache-2.0; datos de sensores.
- https://github.com/giro3d-org/Giro3D — MIT; geodatos.
- https://github.com/3dgeo-heidelberg/4DGeo — MIT; evolución temporal.
- https://github.com/alexanderalber/penumbra — Apache-2.0; proyección.

## Control de aceptación previo al evento
- Confirmar modelo físico, alimentación según manual y puerto visible.
- Cerrar el visor oficial, conectar desde Chrome/Edge, comprobar recepción estable.
- Comparar distancia con cinta métrica en varios puntos; registrar error, condiciones y repetibilidad.
- Probar pérdida de conexión y ausencia de datos, sin retorno automático a datos simulados.
- Validar pantalla completa, monitor de destino, resolución y al menos dos horas de ejecución.
- Mantener modo demostración como respaldo claramente rotulado.
- Si se incorporan datos de Panamá, guardar fuente, fecha, unidad y trazabilidad; no afirmar mediciones no realizadas.
