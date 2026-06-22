import React from 'react';
import useStore from '../store.js';
import { xrStore } from './ModelViewer.jsx';

// ─── Botón VR / 360 ───────────────────────────────────────────────────────────
function ImmersiveButton() {
  const immersive360       = useStore((s) => s.immersive360);
  const vrSupported        = useStore((s) => s.vrSupported);
  const toggleImmersive360 = useStore((s) => s.toggleImmersive360);

  const enterVR = async () => {
    if (vrSupported && navigator.xr) {
      try { await xrStore.enterVR(); return; }
      catch (e) { console.warn('WebXR falló, usando 360°:', e); }
    }
    toggleImmersive360();
  };

  if (immersive360) {
    return (
      <button style={s.exitBtn} onClick={toggleImmersive360}>
        ✕ Salir del modo inmersivo
      </button>
    );
  }

  return (
    <div style={s.immersiveBtnGroup}>
      <button style={s.btn360} onClick={toggleImmersive360}>🔮 Vista 360°</button>
      {vrSupported && <button style={s.btnVR} onClick={enterVR}>🥽 Modo VR</button>}
    </div>
  );
}

// ─── UI principal ─────────────────────────────────────────────────────────────
export default function ViewerUI({ modelConfig }) {
  const immersive360 = useStore((s) => s.immersive360);
  const playing      = useStore((s) => s.playing);
  const { togglePlay, startPlay, goToGallery, triggerResetCamera } = useStore();

  // Modo inmersivo: solo botón de salir
  if (immersive360) {
    return (
      <>
        <div style={s.immersiveHint}>Arrastrá para mirar alrededor</div>
        <ImmersiveButton />
      </>
    );
  }

  return (
    <>
      {/* Barra superior */}
      <div style={s.topBar}>
        <button style={s.backBtn} onClick={goToGallery}>← Galería</button>
        <div style={s.modelTitle}>
          <span style={{ fontSize: 20 }}>{modelConfig.thumbnail || '📦'}</span>
          {modelConfig.name}
        </div>
        <div style={{ width: 90 }} />
      </div>

      {/* Botón Play / Pausa — centrado abajo */}
      <div style={s.playBarWrap}>
        <button
          style={playing ? s.pauseBtn : s.playBtn}
          onClick={playing ? togglePlay : startPlay}
        >
          {playing ? '⏸ Pausar' : '▶ Iniciar'}
        </button>
        <button style={s.resetBtn} onClick={triggerResetCamera} title="Centrar cámara">
          🎯
        </button>
      </div>

      {/* Botones inmersivos abajo a la derecha */}
      <ImmersiveButton />
    </>
  );
}

// ─── Estilos ──────────────────────────────────────────────────────────────────
const s = {
  topBar: {
    position: 'absolute', top: 0, left: 0, right: 0, height: 56,
    background: 'rgba(13,13,20,0.85)', backdropFilter: 'blur(10px)',
    borderBottom: '1px solid rgba(255,255,255,0.08)',
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '0 20px', zIndex: 10, fontFamily: 'system-ui, sans-serif',
  },
  backBtn: {
    background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)',
    color: 'white', borderRadius: 8, padding: '7px 14px',
    cursor: 'pointer', fontSize: 13, fontWeight: 500, width: 90,
  },
  modelTitle: {
    color: 'white', fontSize: 16, fontWeight: 600,
    display: 'flex', alignItems: 'center', gap: 8,
    fontFamily: 'system-ui, sans-serif',
  },

  // Play bar
  playBarWrap: {
    position: 'absolute', bottom: 36, left: '50%', transform: 'translateX(-50%)',
    display: 'flex', alignItems: 'center', gap: 10, zIndex: 20,
  },
  playBtn: {
    background: 'rgba(74,158,255,0.18)', border: '1px solid rgba(74,158,255,0.6)',
    borderRadius: 12, padding: '13px 36px', color: 'white',
    fontFamily: 'system-ui', fontSize: 16, fontWeight: 700,
    cursor: 'pointer', backdropFilter: 'blur(8px)',
    boxShadow: '0 4px 24px rgba(74,158,255,0.25)',
    letterSpacing: '0.02em', whiteSpace: 'nowrap',
  },
  pauseBtn: {
    background: 'rgba(255,180,50,0.15)', border: '1px solid rgba(255,180,50,0.55)',
    borderRadius: 12, padding: '13px 36px', color: 'white',
    fontFamily: 'system-ui', fontSize: 16, fontWeight: 700,
    cursor: 'pointer', backdropFilter: 'blur(8px)',
    boxShadow: '0 4px 24px rgba(255,180,50,0.2)',
    letterSpacing: '0.02em', whiteSpace: 'nowrap',
  },
  resetBtn: {
    background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.15)',
    borderRadius: 10, padding: '12px 14px', color: 'white',
    fontSize: 18, cursor: 'pointer', backdropFilter: 'blur(8px)',
  },

  // Inmersivos
  immersiveBtnGroup: {
    position: 'absolute', bottom: 36, right: 20,
    display: 'flex', flexDirection: 'column', gap: 8, zIndex: 20,
  },
  btn360: {
    background: 'rgba(74,158,255,0.2)', border: '1px solid rgba(74,158,255,0.6)',
    borderRadius: 10, padding: '11px 18px', color: 'white',
    fontFamily: 'system-ui', fontSize: 14, fontWeight: 600,
    cursor: 'pointer', backdropFilter: 'blur(8px)',
    boxShadow: '0 4px 20px rgba(74,158,255,0.2)', whiteSpace: 'nowrap',
  },
  btnVR: {
    background: 'rgba(130,80,255,0.2)', border: '1px solid rgba(130,80,255,0.6)',
    borderRadius: 10, padding: '11px 18px', color: 'white',
    fontFamily: 'system-ui', fontSize: 14, fontWeight: 600,
    cursor: 'pointer', backdropFilter: 'blur(8px)',
    boxShadow: '0 4px 20px rgba(130,80,255,0.2)', whiteSpace: 'nowrap',
  },
  exitBtn: {
    position: 'fixed', bottom: 28, left: '50%', transform: 'translateX(-50%)',
    background: 'rgba(255,80,80,0.2)', border: '1px solid rgba(255,80,80,0.6)',
    borderRadius: 10, padding: '11px 22px', color: 'white',
    fontFamily: 'system-ui', fontSize: 14, fontWeight: 600,
    cursor: 'pointer', backdropFilter: 'blur(8px)', zIndex: 30,
  },
  immersiveHint: {
    position: 'fixed', top: 20, left: '50%', transform: 'translateX(-50%)',
    background: 'rgba(13,13,20,0.7)', backdropFilter: 'blur(8px)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: 20, padding: '8px 20px',
    color: 'rgba(255,255,255,0.6)', fontSize: 13,
    fontFamily: 'system-ui', zIndex: 20, whiteSpace: 'nowrap',
  },
};
