import Stage from './Stage';

type AttackType = 'light' | 'heavy' | 'special' | null;

export default class Player {
  x: number;
  y: number;
  width: number = 50;
  height: number = 70;
  velocityX: number = 0;
  velocityY: number = 0;
  color: string;
  name: string;

  // Physics
  private readonly gravity: number = 1800;
  private readonly moveSpeed: number = 400;
  private readonly jumpForce: number = -650;
  private readonly airMoveSpeed: number = 350;
  private readonly maxFallSpeed: number = 800;

  // State
  isGrounded: boolean = false;
  facingRight: boolean = true;
  canJump: boolean = true;
  private jumpCount: number = 0;
  private readonly maxJumps: number = 2;

  // Combat
  damage: number = 0;
  stocks: number = 3;
  isAttacking: boolean = false;
  isHit: boolean = false;
  isInvincible: boolean = false;
  private attackTimer: number = 0;
  private hitTimer: number = 0;
  private invincibleTimer: number = 0;
  private currentAttack: AttackType = null;

  // Input state
  moveLeft: boolean = false;
  moveRight: boolean = false;
  jump: boolean = false;
  lightAttack: boolean = false;
  heavyAttack: boolean = false;
  specialAttack: boolean = false;

  private readonly playerNumber: number;

  constructor(x: number, y: number, color: string, name: string, playerNumber: number) {
    this.x = x;
    this.y = y;
    this.color = color;
    this.name = name;
    this.playerNumber = playerNumber;
  }

  update(deltaTime: number, stage: Stage) {
    // Update timers
    if (this.attackTimer > 0) {
      this.attackTimer -= deltaTime;
      if (this.attackTimer <= 0) {
        this.isAttacking = false;
        this.currentAttack = null;
      }
    }

    if (this.hitTimer > 0) {
      this.hitTimer -= deltaTime;
      if (this.hitTimer <= 0) {
        this.isHit = false;
      }
    }

    if (this.invincibleTimer > 0) {
      this.invincibleTimer -= deltaTime;
      if (this.invincibleTimer <= 0) {
        this.isInvincible = false;
      }
    }

    // Handle input
    if (!this.isHit && !this.isAttacking) {
      this.handleMovement(deltaTime);
      this.handleAttacks();
    }

    // Apply gravity
    if (!this.isGrounded) {
      this.velocityY += this.gravity * deltaTime;
      this.velocityY = Math.min(this.velocityY, this.maxFallSpeed);
    }

    // Apply velocity
    this.x += this.velocityX * deltaTime;
    this.y += this.velocityY * deltaTime;

    // Platform collision
    this.handlePlatformCollision(stage);

    // Screen boundaries (horizontal wrap for now)
    if (this.x < 0) this.x = 0;
    if (this.x > stage.width - this.width) this.x = stage.width - this.width;
  }

  private handleMovement(deltaTime: number) {
    const speed = this.isGrounded ? this.moveSpeed : this.airMoveSpeed;

    if (this.moveLeft && !this.moveRight) {
      this.velocityX = -speed;
      this.facingRight = false;
    } else if (this.moveRight && !this.moveLeft) {
      this.velocityX = speed;
      this.facingRight = true;
    } else {
      this.velocityX = 0;
    }

    // Jump
    if (this.jump && this.jumpCount < this.maxJumps) {
      this.velocityY = this.jumpForce;
      this.isGrounded = false;
      this.jumpCount++;
      this.jump = false;
    }
  }

  private handleAttacks() {
    if (this.lightAttack) {
      this.performAttack('light', 0.25);
      this.lightAttack = false;
    } else if (this.heavyAttack) {
      this.performAttack('heavy', 0.5);
      this.heavyAttack = false;
    } else if (this.specialAttack) {
      this.performAttack('special', 0.4);
      this.specialAttack = false;
    }
  }

  private performAttack(type: AttackType, duration: number) {
    if (!this.isAttacking) {
      this.isAttacking = true;
      this.currentAttack = type;
      this.attackTimer = duration;
    }
  }

  private handlePlatformCollision(stage: Stage) {
    const wasGrounded = this.isGrounded;
    this.isGrounded = false;

    for (const platform of stage.platforms) {
      const playerBottom = this.y + this.height;
      const playerTop = this.y;
      const playerLeft = this.x;
      const playerRight = this.x + this.width;

      const platformTop = platform.y;
      const platformBottom = platform.y + platform.height;
      const platformLeft = platform.x;
      const platformRight = platform.x + platform.width;

      // Check if player is overlapping platform horizontally
      if (playerRight > platformLeft && playerLeft < platformRight) {
        // Landing on top of platform
        if (playerBottom >= platformTop && playerBottom <= platformTop + 20 && this.velocityY >= 0) {
          this.y = platformTop - this.height;
          this.velocityY = 0;
          this.isGrounded = true;
          this.jumpCount = 0;
        }
      }
    }

    if (!wasGrounded && this.isGrounded) {
      // Just landed
    }
  }

  takeHit(damage: number, knockback: { x: number; y: number }, attackerFacingRight: boolean) {
    this.damage += damage;
    this.isHit = true;
    this.hitTimer = 0.3;

    // Knockback based on damage
    const damageMultiplier = 1 + (this.damage / 100);
    const direction = attackerFacingRight ? 1 : -1;

    this.velocityX = knockback.x * direction * damageMultiplier;
    this.velocityY = knockback.y * damageMultiplier;
    this.isGrounded = false;
  }

  respawn(x: number, y: number) {
    this.stocks--;
    this.damage = 0;
    this.x = x;
    this.y = y;
    this.velocityX = 0;
    this.velocityY = 0;
    this.isHit = false;
    this.isAttacking = false;
    this.isInvincible = true;
    this.invincibleTimer = 2;
  }

  getAttackDamage(): number {
    switch (this.currentAttack) {
      case 'light': return 5;
      case 'heavy': return 15;
      case 'special': return 10;
      default: return 0;
    }
  }

  getKnockback(): { x: number; y: number } {
    switch (this.currentAttack) {
      case 'light': return { x: 300, y: -200 };
      case 'heavy': return { x: 500, y: -400 };
      case 'special': return { x: 400, y: -500 };
      default: return { x: 0, y: 0 };
    }
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.save();

    // Invincibility flashing
    if (this.isInvincible) {
      ctx.globalAlpha = Math.sin(Date.now() / 100) * 0.5 + 0.5;
    }

    // Hit flash
    if (this.isHit) {
      ctx.fillStyle = 'white';
    } else {
      ctx.fillStyle = this.color;
    }

    // Draw body
    ctx.fillRect(this.x, this.y, this.width, this.height);

    // Draw face direction indicator
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    const eyeOffset = this.facingRight ? 30 : 15;
    ctx.fillRect(this.x + eyeOffset, this.y + 15, 8, 8);
    ctx.fillRect(this.x + eyeOffset, this.y + 30, 8, 8);

    // Draw attack indicator
    if (this.isAttacking) {
      ctx.fillStyle = 'rgba(255, 255, 0, 0.6)';
      const attackX = this.facingRight ? this.x + this.width : this.x - 60;

      let attackWidth = 60;
      let attackHeight = 30;
      let attackY = this.y + this.height / 2 - attackHeight / 2;

      if (this.currentAttack === 'heavy') {
        attackWidth = 80;
        attackHeight = 50;
        attackY = this.y + this.height / 2 - attackHeight / 2;
      } else if (this.currentAttack === 'special') {
        attackWidth = 70;
        attackHeight = 70;
        attackY = this.y + this.height / 2 - attackHeight / 2;
      }

      ctx.fillRect(attackX, attackY, attackWidth, attackHeight);
    }

    ctx.restore();
  }
}
