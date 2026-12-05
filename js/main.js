window.addEventListener("DOMContentLoaded", () => {
  const canvas = document.getElementById("gameCanvas");
  if (!canvas) {
    console.error("Game canvas #gameCanvas not found.");
    return;
  }

  const game = new window.SiloGame.Game(canvas);
  window.siloGameInstance = game;
  game.start();
});
