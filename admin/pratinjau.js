// Dipakai di dalam pratinjau admin sebagai pengganti data.js.
Object.assign(window, JSON.parse(frameElement.dataset.draf));
addEventListener("click", e => { if (e.target.closest("a")) e.preventDefault(); }, true);
