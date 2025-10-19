import Player from './Player';

export default class InputHandler {
  private player1: Player;
  private player2: Player;
  private keys: Set<string> = new Set();

  constructor(player1: Player, player2: Player) {
    this.player1 = player1;
    this.player2 = player2;

    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
  }

  cleanup() {
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
  }

  private handleKeyDown = (e: KeyboardEvent) => {
    this.keys.add(e.key.toLowerCase());

    // Player 1 controls (WASD + GHJ)
    if (e.key.toLowerCase() === 'a') {
      this.player1.moveLeft = true;
    }
    if (e.key.toLowerCase() === 'd') {
      this.player1.moveRight = true;
    }
    if (e.key.toLowerCase() === 'w') {
      this.player1.jump = true;
    }
    if (e.key.toLowerCase() === 'g') {
      this.player1.lightAttack = true;
    }
    if (e.key.toLowerCase() === 'h') {
      this.player1.heavyAttack = true;
    }
    if (e.key.toLowerCase() === 'j') {
      this.player1.specialAttack = true;
    }

    // Player 2 controls (Arrow keys + Numpad 1,2,3)
    if (e.key === 'ArrowLeft') {
      this.player2.moveLeft = true;
      e.preventDefault();
    }
    if (e.key === 'ArrowRight') {
      this.player2.moveRight = true;
      e.preventDefault();
    }
    if (e.key === 'ArrowUp') {
      this.player2.jump = true;
      e.preventDefault();
    }
    if (e.key === '1' || e.key === 'End') {
      this.player2.lightAttack = true;
    }
    if (e.key === '2' || e.key === 'ArrowDown') {
      this.player2.heavyAttack = true;
      if (e.key === 'ArrowDown') e.preventDefault();
    }
    if (e.key === '3' || e.key === 'PageDown') {
      this.player2.specialAttack = true;
    }
  };

  private handleKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.key.toLowerCase());

    // Player 1 controls
    if (e.key.toLowerCase() === 'a') {
      this.player1.moveLeft = false;
    }
    if (e.key.toLowerCase() === 'd') {
      this.player1.moveRight = false;
    }
    if (e.key.toLowerCase() === 'w') {
      this.player1.jump = false;
    }

    // Player 2 controls
    if (e.key === 'ArrowLeft') {
      this.player2.moveLeft = false;
    }
    if (e.key === 'ArrowRight') {
      this.player2.moveRight = false;
    }
    if (e.key === 'ArrowUp') {
      this.player2.jump = false;
    }
  };
}
