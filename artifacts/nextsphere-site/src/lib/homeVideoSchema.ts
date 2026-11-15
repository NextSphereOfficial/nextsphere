/** The initial HTML stays Italian; the interactive page describes its selected film. */
export const homeVideoSchema = {
  '@context': 'https://schema.org',
  '@type': 'VideoObject',
  name: 'Demo NextSphere: configurazione e risposta del chatbot AI',
  description: "Video dimostrativo di 20 secondi, senza audio e in italiano: l'host inserisce gli orari di check-in e NextSphere risponde all'ospite usando quelle informazioni.",
  thumbnailUrl: 'https://www.nextsphere.it/media/nextsphere-demo-poster.jpg',
  contentUrl: 'https://www.nextsphere.it/media/nextsphere-demo.mp4',
  uploadDate: '2026-10-01',
  duration: 'PT20S',
  inLanguage: 'it',
};

export function homeVideoSchemaForLanguage(language: 'it' | 'en') {
  if (language === 'it') return homeVideoSchema;
  return {
    ...homeVideoSchema,
    name: 'NextSphere demo: property information and guest answers',
    description: 'A silent 20-second illustrative demo in English: the host enters check-in hours and NextSphere answers the guest using that information.',
    thumbnailUrl: 'https://www.nextsphere.it/media/nextsphere-demo-en-poster.jpg',
    contentUrl: 'https://www.nextsphere.it/media/nextsphere-demo-en.mp4',
    // English film created with this update; no earlier upload history exists.
    uploadDate: '2026-11-15',
    inLanguage: 'en',
  };
}
