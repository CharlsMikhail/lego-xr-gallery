import { create } from 'zustand';

const useStore = create((set) => ({
  activeModel:    null,
  playing:        false,
  animationSpeed: 1,
  showWireframe:  false,
  showAxes:       false,
  autoRotate:     false,
  resetCamera:    0,
  immersive360:   false,
  vrSupported:    false,
  _autoEnterVR:   false,   // señal para auto-entrar en VR al montar el Canvas

  setActiveModel: (model) => set({
    activeModel:  model,
    playing:      false,
    autoRotate:   model?.autoRotate ?? false,
    immersive360: false,
  }),

  toggleImmersive360: () => set((s) => ({ immersive360: !s.immersive360 })),
  setVrSupported:     (v) => set({ vrSupported: v }),

  togglePlay:        () => set((s) => ({ playing: !s.playing })),
  startPlay:         () => set({ playing: true }),
  setAnimationSpeed: (v) => set({ animationSpeed: v }),
  toggleWireframe:   () => set((s) => ({ showWireframe: !s.showWireframe })),
  toggleAxes:        () => set((s) => ({ showAxes: !s.showAxes })),
  toggleAutoRotate:  () => set((s) => ({ autoRotate: !s.autoRotate })),
  triggerResetCamera:() => set((s) => ({ resetCamera: s.resetCamera + 1 })),
  goToGallery:       () => set({ activeModel: null, playing: false, _autoEnterVR: false }),
}));

export default useStore;
