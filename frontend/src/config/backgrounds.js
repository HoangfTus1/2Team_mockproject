const files = import.meta.glob('../background/*.{jpg,jpeg,png,webp}', {
  eager: true,
  query: '?url',
  import: 'default',
});

const toLabel = (id) =>
  id
    .replace(/^BG_/, '')
    .replace(/^CS_/, 'Scene ')
    .replace(/_/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2');

export const BACKGROUNDS = Object.entries(files)
  .map(([path, url]) => {
    const id = path.split('/').pop().replace(/\.\w+$/, '');
    return { id, url, label: toLabel(id) };
  })
  .sort((a, b) => a.label.localeCompare(b.label));