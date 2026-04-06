// script.js
document.addEventListener('DOMContentLoaded', () => {
  const grid = document.getElementById('grid');
  const cells = Array.from(document.querySelectorAll('.cell'));
  const submitBtn = document.getElementById('submit');
  const refreshBtn = document.getElementById('refresh');

  // Toggle selection on click
  grid.addEventListener('click', (e) => {
    const cell = e.target.closest('.cell');
    if (!cell) return;
    toggleCell(cell);
  });

  // Keyboard support for each cell: Space or Enter toggles selection
  cells.forEach(cell => {
    cell.addEventListener('keydown', (e) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        toggleCell(cell);
      }
      // Arrow navigation inside grid
      if (['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)) {
        e.preventDefault();
        focusNeighbor(cell, e.key);
      }
    });
  });

  // Toggle helper
  function toggleCell(cell) {
    cell.classList.toggle('selected');
    const checked = cell.classList.contains('selected');
    cell.setAttribute('aria-pressed', checked ? 'true' : 'false');
  }

  // Focus neighbor for arrow keys in 3x3 grid
  function focusNeighbor(cell, key) {
    const idx = parseInt(cell.dataset.index, 10);
    const row = Math.floor(idx / 3);
    const col = idx % 3;
    let nRow = row, nCol = col;
    if (key === 'ArrowLeft') nCol = Math.max(0, col - 1);
    if (key === 'ArrowRight') nCol = Math.min(2, col + 1);
    if (key === 'ArrowUp') nRow = Math.max(0, row - 1);
    if (key === 'ArrowDown') nRow = Math.min(2, row + 1);
    const nIdx = nRow * 3 + nCol;
    const neighbor = document.querySelector(`.cell[data-index="${nIdx}"]`);
    if (neighbor) neighbor.focus();
  }

  // Submit handler
  submitBtn.addEventListener('click', () => {
    const selected = cells.filter(c => c.classList.contains('selected')).map(c => parseInt(c.dataset.index, 10));
    // Example POST to backend. Replace URL and payload as needed.
    fetch('/captcha/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ selected })
    })
    .then(res => res.json())
    .then(json => {
      if (json && json.success) {
        alert('Passed');
      } else {
        alert('Failed');
      }
    })
    .catch(() => {
      alert('Lỗi mạng');
    });
  });

  // Refresh handler
  refreshBtn.addEventListener('click', () => {
    // If you have a backend endpoint to fetch a new challenge, call it here.
    // For demo simply reload the page.
    location.reload();
  });

  // Expose a small API for integration if needed
  window.captcha3x3 = {
    getSelectedIndexes: () => cells.filter(c => c.classList.contains('selected')).map(c => parseInt(c.dataset.index, 10)),
    clearSelection: () => cells.forEach(c => c.classList.remove('selected')),
    setInstruction: (text) => {
      const instr = document.getElementById('instr');
      if (instr) instr.innerHTML = text;
    }
  };
});
