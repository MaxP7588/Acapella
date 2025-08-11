# Acapella Mixer

Una aplicación web para mezclar múltiples pistas de audio y video creando efectos de coro a capella.

## Características

- **Interfaz modular**: TopBar, Sidebar colapsable, DropZone y Timeline separados en componentes
- **Drag & Drop**: Arrastra archivos de audio/video directamente
- **Controles por pista**: Volumen, mute, offset temporal
- **Timeline visual**: Visualiza cuando empieza cada pista
- **Reproducción sincronizada**: Play All/Stop All respetando offsets

## Estructura del proyecto

```
src/
├── components/
│   ├── TopBar.tsx      # Barra superior con controles
│   ├── Sidebar.tsx     # Barra lateral colapsable
│   ├── DropZone.tsx    # Zona de carga y gestión de pistas
│   └── Timeline.tsx    # Línea temporal con barras
├── hooks/
│   └── useTracks.ts    # Hook para gestión de pistas
├── App.tsx             # Componente principal
├── main.tsx            # Punto de entrada
└── style.css           # Estilos globales
```

## Comenzar

```bash
npm install
npm start
```

La aplicación se abrirá en http://localhost:5173/

## Próximas características

- [ ] Mezcla de audio con Web Audio API
- [ ] Exportación a WAV/MP4
- [ ] Sincronización automática por detección de picos
- [ ] PWA para uso offline
- [ ] Empaquetado para desktop/móvil
