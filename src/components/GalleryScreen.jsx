import React, { useEffect, useState } from 'react';
import { MODELS } from '../models/index.js';
import useStore from '../store.js';

export default function GalleryScreen() {
  const setActiveModel = useStore((s) => s.setActiveModel);
  const [vrSupported, setVrSupported] = useState(false);
  const [isQuest, setIsQuest]         = useState(false);

  useEffect(() => {
    // Detectar Meta Quest / headset
    const ua = navigator.userAgent || '';
    setIsQuest(/OculusBrowser|Quest|VR|XR/i.test(ua));

    // Detectar soporte WebXR real
    navigator.xr?.isSessionSupported('immersive-vr')
      .then(setVrSupported)
      .catch(() => setVrSupported(false));
  }, []);

  const handleSelectModel = (model) => {
    setActiveModel(model);
    // En Quest/VR, después de montar el Canvas, auto-arrancar VR
    if (vrSupported) {
      useStore.setState({ _autoEnterVR: true });
    }
  };

  return (
    <div style={st.root}>
      <div style={st.header}>
        <div style={st.logo}>⚙️ LEGO XR</div>
        <p style={st.subtitle}>Galería de mecanismos interactivos</p>

        {/* Banner VR — solo visible en headsets */}
        {vrSupported && (
          <div style={st.vrBanner}>
            <span style={{ fontSize: 28 }}>🥽</span>
            <div>
              <div style={{ fontWeight: 700, fontSize: 15 }}>Dispositivo VR detectado</div>
              <div style={{ fontSize: 13, opacity: 0.7 }}>
                Elegí un modelo para verlo en realidad virtual
              </div>
            </div>
          </div>
        )}
      </div>

      <div style={st.grid}>
        {MODELS.map((model) => (
          <button
            key={model.id}
            style={st.card}
            onClick={() => handleSelectModel(model)}
            onMouseEnter={(e) => Object.assign(e.currentTarget.style, st.cardHover)}
            onMouseLeave={(e) => Object.assign(e.currentTarget.style, st.card)}
          >
            <div style={st.cardIcon}>{model.thumbnail || '📦'}</div>
            <div style={st.cardName}>{model.name}</div>
            <div style={st.cardDesc}>{model.description}</div>
            {vrSupported && (
              <div style={st.vrTag}>🥽 Toca para ver en VR</div>
            )}
            {!vrSupported && (
              <div style={st.cardCta}>Ver modelo →</div>
            )}
          </button>
        ))}
      </div>

      <div style={st.footer}>
        Poné tus archivos <code style={st.code}>.glb</code> en{' '}
        <code style={st.code}>public/models/</code> y registralos en{' '}
        <code style={st.code}>src/models/index.js</code>
      </div>
    </div>
  );
}

const st = {
  root: {
    width: '100%', height: '100%',
    background: '#0d0d14', color: 'white',
    fontFamily: 'system-ui, -apple-system, sans-serif',
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    overflowY: 'auto', padding: '40px 24px',
  },
  header: { textAlign: 'center', marginBottom: 40 },
  logo: { fontSize: 32, fontWeight: 700, letterSpacing: '-0.5px', marginBottom: 8 },
  subtitle: { fontSize: 16, opacity: 0.5, margin: 0 },
  vrBanner: {
    marginTop: 24,
    display: 'flex', alignItems: 'center', gap: 14,
    background: 'rgba(130,80,255,0.15)',
    border: '1px solid rgba(130,80,255,0.5)',
    borderRadius: 14, padding: '14px 22px',
    color: 'white', textAlign: 'left',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
    gap: 16, width: '100%', maxWidth: 900,
  },
  card: {
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: 16, padding: '28px 24px',
    cursor: 'pointer', color: 'white', textAlign: 'left',
    display: 'flex', flexDirection: 'column', gap: 8,
    transition: 'all 0.18s ease',
  },
  cardHover: {
    background: 'rgba(74,158,255,0.12)',
    border: '1px solid rgba(74,158,255,0.5)',
    borderRadius: 16, padding: '28px 24px',
    cursor: 'pointer', color: 'white', textAlign: 'left',
    display: 'flex', flexDirection: 'column', gap: 8,
    transform: 'translateY(-2px)',
  },
  cardIcon: { fontSize: 40, marginBottom: 4 },
  cardName: { fontSize: 17, fontWeight: 600 },
  cardDesc: { fontSize: 13, opacity: 0.55, lineHeight: 1.5 },
  vrTag: {
    marginTop: 8,
    background: 'rgba(130,80,255,0.2)',
    border: '1px solid rgba(130,80,255,0.5)',
    color: '#c080ff', borderRadius: 8,
    padding: '6px 12px', fontSize: 13, fontWeight: 600,
    display: 'inline-block',
  },
  cardCta: { fontSize: 13, color: '#4a9eff', marginTop: 4 },
  footer: { marginTop: 40, fontSize: 12, opacity: 0.35, textAlign: 'center' },
  code: { background: 'rgba(255,255,255,0.1)', padding: '1px 5px', borderRadius: 4, fontFamily: 'monospace' },
};
