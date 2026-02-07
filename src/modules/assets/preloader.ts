import { getAssetsForWorld, type AssetEntry } from './manifest';

/**
 * Precarga un conjunto de assets de audio.
 * Crea elementos <audio> y espera a que estén listos para reproducirse.
 */
export async function preloadAudioAssets(
  assets: AssetEntry[],
): Promise<Map<string, HTMLAudioElement>> {
  const audioMap = new Map<string, HTMLAudioElement>();
  const audioAssets = assets.filter((a) => a.type === 'audio');

  const promises = audioAssets.map(
    (asset) =>
      new Promise<void>((resolve) => {
        const audio = new Audio(asset.src);
        audio.preload = 'auto';

        audio.addEventListener('canplaythrough', () => {
          audioMap.set(asset.key, audio);
          resolve();
        });

        audio.addEventListener('error', () => {
          console.warn(`[Preloader] No se pudo cargar audio: ${asset.src}`);
          resolve(); // No bloquear por un audio faltante
        });

        // Forzar carga
        audio.load();
      }),
  );

  await Promise.all(promises);
  return audioMap;
}

/**
 * Precarga un conjunto de assets de imagen (sprites/icons).
 * Crea elementos <img> y espera a que se descarguen.
 */
export async function preloadImageAssets(
  assets: AssetEntry[],
): Promise<Map<string, HTMLImageElement>> {
  const imageMap = new Map<string, HTMLImageElement>();
  const imageAssets = assets.filter(
    (a) => a.type === 'sprite' || a.type === 'icon',
  );

  const promises = imageAssets.map(
    (asset) =>
      new Promise<void>((resolve) => {
        const img = new Image();

        img.onload = () => {
          imageMap.set(asset.key, img);
          resolve();
        };

        img.onerror = () => {
          console.warn(`[Preloader] No se pudo cargar imagen: ${asset.src}`);
          resolve(); // No bloquear por una imagen faltante
        };

        img.src = asset.src;
      }),
  );

  await Promise.all(promises);
  return imageMap;
}

/**
 * Precarga todos los assets necesarios para un mundo.
 * Combina audio e imágenes.
 */
export async function preloadWorldAssets(worldId: string) {
  const assets = getAssetsForWorld(worldId);

  const [audioMap, imageMap] = await Promise.all([
    preloadAudioAssets(assets),
    preloadImageAssets(assets),
  ]);

  return { audioMap, imageMap };
}
