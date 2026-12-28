# DeltaX Scan3D — escáner manual experimental

Página: https://carlosvargasm.github.io/DeltaX-InvisibleUniverse/scan3d/index.html

Este módulo es una aplicación web local original, integrada sin sustituir Radar360 ni las escenas artísticas. Conecta directamente al LD06/LD19 mediante el adaptador USB-UART. No exige ESP32, servomotor ni pantalla externa. No es una aplicación Android nativa ni un sistema metrológico validado.

## Uso

1. **Windows:** Chrome o Edge con Web Serial. Conectar por USB, liberar el puerto de cualquier otro programa, abrir la página HTTPS o `scan3d/index.html` en Chrome/Edge (si la política local impide usar USB, servir el repositorio vía `python -m http.server 8000` y abrir `http://localhost:8000/scan3d/`).
2. **Android:** Chrome HTTPS, USB-OTG con alimentación apropiada. La opción WebUSB implementa CP210x (VID 10C4:PID EA60) y FT232R (0403:6001), UART 8N1; otros adaptadores no se declaran compatibles. WebUSB y ARCore dependen del dispositivo, sistema, navegador y permisos. Confirmar IDs y compatibilidad con el hardware real. La app no se conecta por Bluetooth ni necesita conexión remota.
3. Elegir velocidad conforme al manual (LD06/LD19 normalmente 230400 baud) y conectar. Esperar tramas válidas, no confundir el botón «Conectado» con datos recibidos.
4. Seleccionar uno de tres métodos:
   - **Giro manual, punto fijo:** mantener el centro de rotación físicamente fijo; medir el ángulo respecto a la horizontal con una referencia real. Capturar un plano, detener, ajustar ángulo y continuar. No caminar: la aplicación no conoce traslación.
   - **IMU del teléfono, punto fijo:** fijar el teléfono rígidamente al sensor, comenzar con plano horizontal y configurar el montaje. Activar orientación y calibrar; conservar el origen físico. La orientación del navegador puede sufrir deriva; no mide posición. No recalibrar durante una misma captura.
   - **AR del teléfono, movimiento libre experimental:** dispositivo compatible con ARCore y WebXR `immersive-ar`, permisos de cámara y soporte de DOM overlay. Fijar rígidamente el LiDAR y medir la transformación extrínseca. Abrir seguimiento AR; capturar solo cuando la pose está disponible y no es posición emulada. La pose visual-inercial es aproximada; movimiento rápido, luz inadecuada, reflejos o pérdida de seguimiento afectan la calidad. Una nueva sesión AR genera otro origen y no se combina automáticamente con la anterior.
5. Iniciar/detener captura. Girar el visor o cambiar a vista superior. Colorear por altura, retorno o distancia; el color es pseudocolor. El visor muestra una muestra uniforme para rendimiento cuando hay muchos puntos; **exporta todos los puntos aceptados**, no solo los dibujados. Mantener una captura razonable para la RAM disponible y exportar antes de cerrar. No usa cuota externa ni sube datos; tras la primera carga HTTPS, un service worker prepara los archivos básicos para funcionamiento offline (comprobar en el equipo).
6. Exportar CSV (XYZ, intensidad, ángulo, distancia, tiempo host aproximado, sello del sensor y pose), PLY binario (XYZ en metros, RGB pseudocolor e intensidad) y JSON (calibración y metadatos de sesión). Los CSV importados se rotulan «origen no verificado»; la escena de ejemplo no se exporta.

## Mejora visual en el computador

- [Open3D](https://www.open3d.org/): componente opcional; instalar en un entorno Python compatible `python -m pip install open3d`.
- Abrir una copia de la nube sin alterar la medición original: `python enhance.py original.ply copia.ply --view`.
- Opcional: `python enhance.py original.ply visual.ply --voxel 0.02 --neighbors 16 --view` (los parámetros son ejemplos, deben elegirse según densidad y calidad).
- `--mesh` estima una superficie Poisson; puede generar superficies no medidas. No confundir con dato LiDAR, ni usarla como evidencia de medición sin validación.
- [CloudCompare](https://www.cloudcompare.org/): abrir directamente el PLY para inspección y mediciones. El archivo original se conserva.

## Qué se incorporó y qué no

| Fuente | Uso |
|---|---|
| [LDROBOT SDK](https://github.com/ldrobotSensorTeam/ldlidar_sdk) y [LD19](https://www.waveshare.com/wiki/DTOF_LIDAR_LD19) | Protocolo LD de 47 bytes, CRC8 0x4D; lector original basado en protocolo y en las pruebas del proyecto. |
| [PiLiDAR](https://github.com/PiLiDAR/PiLiDAR) | Referencia de planos rotados y PLY. Su código y diseño motorizado no se copiaron. |
| [TheScunGun](https://github.com/NaitikDobariya/TheScunGun) | Referencia de enfoque manual LiDAR+IMU; usa otro sensor y está en desarrollo. No se importó el código ROS2. |
| [Open3D](https://github.com/isl-org/Open3D) | Exportación interoperable y script opcional `enhance.py`, dependency no vendorizada. |
| [CloudCompare](https://www.cloudcompare.org/) | Compatible vía PLY; aplicación externa, no embebida. |
| [ARCore](https://developers.google.com/ar/develop) / WebXR | Seguimiento espacial móvil a través del navegador compatible. No se incluye el SDK nativo. |
| [RTAB-Map](https://github.com/introlab/rtabmap) | Referencia para registro/SLAM futuro; no se presenta como integrado. |

El motor gráfico propio WebGL, con proyección 3D por Canvas/CPU como respaldo, no necesita acceso a CDN. En CPU se muestrean hasta 110.000 puntos para visualización; el original se conserva íntegro. El modo inmersivo WebXR sigue requiriendo WebGL. No se incorporó código externo de licencias dudosas. La ruta de adquisición física no está probada y solo se declara perfil LD06/LD19; STL-19P requiere verificar exactamente protocolo, velocidad y equipo.

## Calidad y trazabilidad

Sistema local Y-arriba en metros. Punto local para ángulo a: `(r cos(a),0,r sin(a))`; se aplica transformación de montaje al teléfono, después orientación y posición. Los ángulos del LD se interpolan; el tiempo de medición se aproxima desde llegada USB y velocidad angular. No hay sincronización electrónica ni compensación calibrada de latencia. Se rechaza CRC incorrecto, distancia cero/fuera del rango elegido y puntos sin pose reciente. La reconstrucción no constituye un levantamiento topográfico ni valida diámetro, altura, biomasa, especies o coordenadas globales. La cámara AR se usa para pose; **no hay textura RGB fotográfica aplicada**. La métrica de altura es la extensión vertical del conjunto, no altura de árbol. No se infiere biomasa.

## Pruebas

Desde raíz del repositorio: `node test-core.cjs`; `node scan3d/test-core.cjs`; `node scan3d/test-app.cjs`. La primera conserva el prototipo; la segunda prueba CRC, fragmentación, ángulos, transformaciones, pose reciente, almacenamiento y PLY/CSV. La tercera usa USB/DOM/renderer simulados para validar UI, captura, importación y exportaciones. No reemplazan pruebas WebGL, WebXR, cámara y hardware reales. `python -m py_compile scan3d/enhance.py` valida sintaxis del auxiliar; el procesamiento Open3D requiere instalar la dependencia.

Control físico previo a Panamá: confirmar modelo y adaptador, alimentación USB, validar cinta métrica a varias distancias, medir montaje y desfase temporal, escanear un objeto fijo en varios planos, comparar nube con medidas reales, ensayar recorridos y retorno al inicio, registrar error/repetibilidad, evaluar sol/sombra, probar recuperación de desconexión y estabilidad en el teléfono y PC de exhibición.
