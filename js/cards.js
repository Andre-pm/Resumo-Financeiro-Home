(function () {
  function init() {
    const cardPreview = document.getElementById('card-color-preview');
    document.querySelectorAll('.card-color-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        const color = chip.dataset.color;
        if (cardPreview) cardPreview.style.backgroundColor = color;
        document.querySelectorAll('.card-color-chip').forEach((c) => {
          c.classList.remove('ring-2', 'ring-obsidian', 'ring-offset-1');
        });
        chip.classList.add('ring-2', 'ring-obsidian', 'ring-offset-1');
      });
    });
  }

  window.ResumoApp.cards = {
    init,
  };
})();
