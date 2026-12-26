// His evening is kept in this browser, so the page can be closed at any time. One small record under one name; a page that may not keep anything simply starts from the beginning.
// What is in it is decided by `J.pack` and read back by `J.unpack` in shades.js. A new shape of the record gets a new number, and an old one that cannot be read is left alone.
const NAME = 'vesper-painting', V = 1; export const COUNT = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
export const kept = () => { try { const s = JSON.parse(localStorage.getItem(NAME)); return s && s.v === V && Array.isArray(s.freed) && s.freed.length ? s : null; } catch { return null; } };
export const keep = s => { try { localStorage.setItem(NAME, JSON.stringify({ v: V, ...s })); } catch {} };
export const forget = () => { try { localStorage.removeItem(NAME); } catch {} };
export const where = s => s.end ? 'You have the cape. Now let the darkness go.' : s.beaten > 9 ? 'You beat Umbra.' : s.freed.length > 8 && s.beaten > 8 ? 'All nine buildings are lit. Now Umbra is coming.' : `${COUNT[Math.min(9, s.freed.length)]} of nine buildings ${s.freed.length > 1 ? 'are' : 'is'} lit again.`;
