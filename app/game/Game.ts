import Player from './Player';
import Stage from './Stage';
import InputHandler from './InputHandler';

export default class Game {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private player1: Player;
  private player2: Player;
  private stage: Stage;
  private inputHandler: InputHandler;
  private animationId: number | null = null;
  private lastTime: number = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;

    this.stage = new Stage(canvas.width, canvas.height);

    this.player1 = new Player(300, 300, '#ff6b6b', 'Player 1', 1);
    this.player2 = new Player(900, 300, '#4dabf7', 'Player 2', 2);

    this.inputHandler = new InputHandler(this.player1, this.player2);
  }

  start() {
    this.lastTime = performance.now();
    this.gameLoop(this.lastTime);
  }

  stop() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
    this.inputHandler.cleanup();
  }

  private gameLoop = (currentTime: number) => {
    const deltaTime = Math.min((currentTime - this.lastTime) / 1000, 0.1);
    this.lastTime = currentTime;

    this.update(deltaTime);
    this.render();

    this.animationId = requestAnimationFrame(this.gameLoop);
  };

  private update(deltaTime: number) {
    this.player1.update(deltaTime, this.stage);
    this.player2.update(deltaTime, this.stage);

    // Check collisions and combat
    this.checkCombat();

    // Check if players are out of bounds
    this.checkBounds();
  }

  private checkCombat() {
    // Player 1 attacking Player 2
    if (this.player1.isAttacking && this.checkCollision(this.player1, this.player2)) {
      if (!this.player2.isHit && !this.player2.isInvincible) {
        this.player2.takeHit(this.player1.getAttackDamage(), this.player1.getKnockback(), this.player1.facingRight);
      }
    }

    // Player 2 attacking Player 1
    if (this.player2.isAttacking && this.checkCollision(this.player2, this.player1)) {
      if (!this.player1.isHit && !this.player1.isInvincible) {
        this.player1.takeHit(this.player2.getAttackDamage(), this.player2.getKnockback(), this.player2.facingRight);
      }
    }
  }

  private checkCollision(attacker: Player, defender: Player): boolean {
    const attackRange = 80;
    const dx = defender.x - attacker.x;
    const dy = defender.y - attacker.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    // Check if defender is in front of attacker
    const inFront = attacker.facingRight ? dx > 0 : dx < 0;

    return distance < attackRange && inFront;
  }

  private checkBounds() {
    const buffer = 100;

    if (this.player1.y > this.canvas.height + buffer) {
      this.player1.respawn(300, 200);
    }

    if (this.player2.y > this.canvas.height + buffer) {
      this.player2.respawn(900, 200);
    }
  }

  private render() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw stage
    this.stage.draw(this.ctx);

    // Draw players
    this.player1.draw(this.ctx);
    this.player2.draw(this.ctx);

    // Draw UI
    this.drawUI();
  }

  private drawUI() {
    const padding = 40;
    const barWidth = 300;
    const barHeight = 30;

    // Player 1 UI (top left)
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    this.ctx.fillRect(padding - 10, padding - 10, barWidth + 20, 100);

    this.ctx.fillStyle = 'white';
    this.ctx.font = 'bold 20px Arial';
    this.ctx.fillText(this.player1.name, padding, padding);

    // Damage percentage
    this.ctx.font = 'bold 32px Arial';
    this.ctx.fillStyle = this.player1.color;
    this.ctx.fillText(`${Math.floor(this.player1.damage)}%`, padding, padding + 35);

    // Stocks
    this.ctx.font = '20px Arial';
    this.ctx.fillStyle = 'white';
    this.ctx.fillText(`Stocks: ${'★'.repeat(this.player1.stocks)}`, padding, padding + 65);

    // Player 2 UI (top right)
    const p2X = this.canvas.width - padding - barWidth;
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    this.ctx.fillRect(p2X - 10, padding - 10, barWidth + 20, 100);

    this.ctx.fillStyle = 'white';
    this.ctx.font = 'bold 20px Arial';
    this.ctx.textAlign = 'right';
    this.ctx.fillText(this.player2.name, p2X + barWidth, padding);

    // Damage percentage
    this.ctx.font = 'bold 32px Arial';
    this.ctx.fillStyle = this.player2.color;
    this.ctx.fillText(`${Math.floor(this.player2.damage)}%`, p2X + barWidth, padding + 35);

    // Stocks
    this.ctx.font = '20px Arial';
    this.ctx.fillStyle = 'white';
    this.ctx.fillText(`${'★'.repeat(this.player2.stocks)} :Stocks`, p2X + barWidth, padding + 65);

    this.ctx.textAlign = 'left';

    // Game over check
    if (this.player1.stocks === 0 || this.player2.stocks === 0) {
      this.drawGameOver();
    }
  }

  private drawGameOver() {
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    this.ctx.fillStyle = 'white';
    this.ctx.font = 'bold 72px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('GAME OVER', this.canvas.width / 2, this.canvas.height / 2 - 40);

    const winner = this.player1.stocks > 0 ? this.player1 : this.player2;
    this.ctx.fillStyle = winner.color;
    this.ctx.font = 'bold 48px Arial';
    this.ctx.fillText(`${winner.name} WINS!`, this.canvas.width / 2, this.canvas.height / 2 + 40);

    this.ctx.fillStyle = 'white';
    this.ctx.font = '24px Arial';
    this.ctx.fillText('Refresh to play again', this.canvas.width / 2, this.canvas.height / 2 + 100);

    this.ctx.textAlign = 'left';
  }
}
