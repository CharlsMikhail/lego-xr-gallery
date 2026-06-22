/**
 * ============================================================
 *  REGISTRO DE MODELOS
 *  Agregá acá cada .glb que pongas en /public/models/
 * ============================================================
 *
 *  file: null  → modelo de demo procedural (no necesita archivo)
 *  file: 'nombre.glb' → archivo en /public/models/nombre.glb
 */

export const MODELS = [
  // ── Modelo de demo procedural (funciona siempre, sin GLB) ──
  {
    id: '__demo__',
    file: null,
    name: 'Demo — Engranajes',
    description: 'Modelo procedural de prueba, no necesita archivo GLB',
    thumbnail: '🔩',
    scale: 1,
    position: [0, 0, 0],
    autoRotate: true,
    animations: [],
  },

  // ── Tus modelos reales (copiar el .glb a public/models/) ──
  {
    id: 'pantografo',
    file: 'pantografo3.glb',
    name: 'Pantógrafo LEGO',
    description: 'Mecanismo pantógrafo con ejes Technic — requiere pantografo.glb',
    thumbnail: '⚙️',
    scale: 1,
    position: [0, 0, 0],
    autoRotate: false,
    animations: [],
  },


    {
    id: 'pantografo',
    file: 'pantografo4.glb',
    name: 'Pantógrafo LEGO',
    description: 'Mecanismo pantógrafo con ejes Technic — requiere pantografo.glb',
    thumbnail: '⚙️',
    scale: 1,
    position: [0, 0, 0],
    autoRotate: false,
    animations: [],
  },
  {
    id: 'test',
    file: 'test.glb',
    name: 'test LEGO',
    description: 'Mecanismo pantógrafo con ejes Technic — requiere pantografo.glb',
    thumbnail: '⚙️',
    scale: 1,
    position: [0, 0, 0],
    autoRotate: false,
    animations: [],
  },
  // Agrega más modelos así:
  // {
  //   id: 'grua',
  //   file: 'grua.glb',
  //   name: 'Grúa Technic',
  //   description: '...',
  //   thumbnail: '🏗️',
  //   scale: 1,
  //   position: [0, 0, 0],
  //   autoRotate: false,
  //   animations: ['Subir', 'Bajar'],
  // },
];
