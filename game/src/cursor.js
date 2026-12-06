// cursor.js — label kursor yang melayang mengikuti tetikus.
// Label menyebut nama hotspot, atau perintah "Pakai X pada Y" bila
// sebuah benda inventaris sedang dipilih, supaya pemain selalu tahu
// apa yang akan dijawab oleh sebuah klik.

export function labelTextFor(spot, selectedItemName) {
  if (!spot) return '';
  if (selectedItemName) return `Pakai ${selectedItemName} pada ${spot.name}`;
  return spot.name;
}

export function placeLabel(labelEl, stageEl, clientX, clientY) {
  const rect = stageEl.getBoundingClientRect();
  labelEl.style.left = `${clientX - rect.left}px`;
  labelEl.style.top = `${clientY - rect.top}px`;
}

export function showLabel(labelEl, text) {
  if (!text) {
    labelEl.style.display = 'none';
    return;
  }
  labelEl.textContent = text;
  labelEl.style.display = 'block';
}

export function hideLabel(labelEl) {
  labelEl.style.display = 'none';
}

export function cursorFor(spot, hasSelection) {
  if (spot) return 'pointer';
  return hasSelection ? 'crosshair' : 'pointer';
}
