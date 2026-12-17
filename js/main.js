/**
 * Application entry point. Initializes the game instance once the DOM is ready.
 */
window.addEventListener("DOMContentLoaded", () => {
  const canvas = document.getElementById("gameCanvas");
  if (!canvas || !(canvas instanceof HTMLCanvasElement)) {
    console.error("Game canvas #gameCanvas not found or invalid.");
    return;
  }

  if (!window.SiloGame || !window.SiloGame.Game) {
    console.error("SiloGame.Game module failed to load.");
    return;
  }

  const game = new window.SiloGame.Game(canvas);
  window.siloGameInstance = game;
  game.start();
});
