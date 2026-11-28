// AI sering memakai id yang sama di tiap scene (mis. "layer-1" berulang). Validator mewajibkan id unik
// di seluruh project, jadi id yang bentrok diberi akhiran -2, -3, ... secara otomatis.
// Mengembalikan jumlah id yang diubah.
export function dedupeIds(project: any): number {
  if (!project || typeof project !== "object" || !Array.isArray(project.scenes)) return 0;
  const used = new Set<string>();
  let changed = 0;
  const unique = (id: unknown): string | null => {
    if (typeof id !== "string" || !id) return null;
    if (!used.has(id)) { used.add(id); return null; }
    let n = 2;
    while (used.has(`${id}-${n}`)) n++;
    const next = `${id}-${n}`;
    used.add(next);
    changed++;
    return next;
  };
  for (const scene of project.scenes) {
    if (!scene || typeof scene !== "object") continue;
    const sceneId = unique(scene.id); if (sceneId) scene.id = sceneId;
    for (const layer of Array.isArray(scene.layers) ? scene.layers : []) {
      if (!layer || typeof layer !== "object") continue;
      const layerId = unique(layer.id); if (layerId) layer.id = layerId;
      for (const clip of Array.isArray(layer.clips) ? layer.clips : []) {
        if (!clip || typeof clip !== "object") continue;
        const clipId = unique(clip.id); if (clipId) clip.id = clipId;
      }
    }
  }
  return changed;
}
