import { GameController } from './controllers/GameController.js';
import { GameView } from './views/GameView.js';

document.addEventListener('DOMContentLoaded', () => {
    const controller = new GameController();
    new GameView(controller, 'game-container');
});