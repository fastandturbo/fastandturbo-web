export type VoicePreset = {
  id: string;
  label: string;
  edgeVoice: string;
  rate: string;
  pitch: string;
  note: string;
};

/** Softened Spanish neural presets — slower + lower pitch = less robotic. */
export const VOICE_PRESETS: VoicePreset[] = [
  {
    id: "alvaro-suave",
    label: "Álvaro (España) · suave",
    edgeVoice: "es-ES-AlvaroNeural",
    rate: "-14%",
    pitch: "-3Hz",
    note: "Voz masculina natural, ritmo de taller",
  },
  {
    id: "jorge-calido",
    label: "Jorge (México) · cálido",
    edgeVoice: "es-MX-JorgeNeural",
    rate: "-12%",
    pitch: "-2Hz",
    note: "Tono cercano, bueno para Reels",
  },
  {
    id: "gonzalo",
    label: "Gonzalo (Colombia)",
    edgeVoice: "es-CO-GonzaloNeural",
    rate: "-12%",
    pitch: "-2Hz",
    note: "Clara y amable",
  },
  {
    id: "elvira",
    label: "Elvira (España)",
    edgeVoice: "es-ES-ElviraNeural",
    rate: "-12%",
    pitch: "-1Hz",
    note: "Voz femenina profesional",
  },
  {
    id: "ximena",
    label: "Ximena (España)",
    edgeVoice: "es-ES-XimenaNeural",
    rate: "-10%",
    pitch: "-1Hz",
    note: "Más dinámica para TikTok",
  },
];

export function resolveVoicePreset(id?: string): VoicePreset {
  return (
    VOICE_PRESETS.find((v) => v.id === id) ||
    VOICE_PRESETS.find((v) => v.id === "alvaro-suave") ||
    VOICE_PRESETS[0]
  );
}
