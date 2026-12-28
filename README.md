# DeltaX-InvisibleUniverse
Interactive LiDAR visualization, immersive digital twins and real-time environmental experiences for DeltaX.


Página: https://carlosvargasm.github.io/DeltaX-InvisibleUniverse/ — la aplicación de `index.html`, sin descargarla.

## Prototipo autónomo — v0.1

Experiencia visual original para Windows, preparada para la demostración no comercial de DeltaX en Panamá. No requiere servidor, instalación de dependencias ni conexión a Internet.

1. Descarga [index.html](./index.html) y abre el archivo local en **Chrome o Microsoft Edge** de escritorio.
2. Prueba Bosque, CO₂, Planeta y Radar. El modo demostración está identificado como simulado.
3. Conecta el LiDAR al adaptador USB y cierra el visor oficial. Selecciona la velocidad del modelo (por defecto 230400 baud) y pulsa Conectar; el navegador solicitará elegir puerto.
4. Al recibir tramas válidas se mostrarán datos reales en el radar. Exporta puntos vigentes en CSV. Las escenas artísticas reaccionan a la proximidad, pero no son mediciones ni reconstrucciones.
5. Usa Recorrido o Exhibición; para pantalla completa usa F. Esc sale de exhibición.

### Alcance y protocolo

El parser procesa tramas de 47 bytes (0x54, 0x2C), CRC-8 polinomio 0x4D, distancias en mm, intensidad y ángulos interpolados. Perfil LD06/LD19; STL-19P queda condicionado a confirmar su manual y comprobar el dispositivo. La prueba física sigue pendiente. No se calcula altura, biomasa, concentración de CO₂ ni georreferenciación.

Referencia: [LD19 Development Manual V2.5](https://botland.store/img/art/inne/21991_Instrukcja%20rozbudowy.pdf).

### Pruebas

Ejecutar `node test-core.cjs` (Node.js, sin dependencias). Valida sintaxis, lógica gráfica con canvas simulado, cambios de escena, recorrido, exhibición, separación de datos, trama fragmentada, CRC, ruido y cruce de 360 grados. La página se comprobó en Chromium el 26 de diciembre de 2026; la prueba física de USB sigue pendiente.

## Scan3D · escaneo manual experimental

[Abrir Scan3D](./scan3d/index.html) · [Instrucciones y validación](./scan3d/README.md).

Visor WebGL con captura LD06/LD19 por USB, reconstrucción de planos mediante inclinación manual, orientación del teléfono en punto fijo y seguimiento WebXR experimental (Android/ARCore compatible). Conserva el prototipo artístico original. Sin servomotor ni ESP32 obligatorio. El escáner distingue simulaciones, capturas del puerto y archivos importados; la precisión, adaptadores y compatibilidad móvil quedan pendientes de prueba física.

### Próximas etapas

Ver [PLAN_PANAMA.md](./PLAN_PANAMA.md). Los demás módulos e integraciones están planificados, no implementados. No se ha copiado software externo en este prototipo.
