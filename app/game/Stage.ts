interface Platform {
  x: number;
  y: number;
  width: number;
  height: number;
}

export default class Stage {
  width: number;
  height: number;
  platforms: Platform[] = [];

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.createPlatforms();
  }

  private createPlatforms() {
    // Main ground platform
    this.platforms.push({
      x: 200,
      y: 550,
      width: 800,
      height: 30
    });

    // Left platform
    this.platforms.push({
      x: 150,
      y: 400,
      width: 200,
      height: 20
    });

    // Right platform
    this.platforms.push({
      x: 850,
      y: 400,
      width: 200,
      height: 20
    });

    // Top center platform
    this.platforms.push({
      x: 500,
      y: 280,
      width: 200,
      height: 20
    });
  }

  draw(ctx: CanvasRenderingContext2D) {
    // Draw background gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, this.height);
    gradient.addColorStop(0, '#87CEEB');
    gradient.addColorStop(1, '#E0F6FF');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, this.width, this.height);

    // Draw clouds
    this.drawClouds(ctx);

    // Draw platforms
    for (const platform of this.platforms) {
      // Platform shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
      ctx.fillRect(platform.x + 5, platform.y + 5, platform.width, platform.height);

      // Platform
      const platformGradient = ctx.createLinearGradient(
        platform.x,
        platform.y,
        platform.x,
        platform.y + platform.height
      );
      platformGradient.addColorStop(0, '#8B4513');
      platformGradient.addColorStop(1, '#654321');
      ctx.fillStyle = platformGradient;
      ctx.fillRect(platform.x, platform.y, platform.width, platform.height);

      // Platform highlight
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.fillRect(platform.x, platform.y, platform.width, 3);

      // Platform border
      ctx.strokeStyle = '#3d2817';
      ctx.lineWidth = 2;
      ctx.strokeRect(platform.x, platform.y, platform.width, platform.height);
    }

    // Draw boundaries indicator
    ctx.strokeStyle = 'rgba(255, 0, 0, 0.3)';
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 10]);
    ctx.strokeRect(0, 0, this.width, this.height);
    ctx.setLineDash([]);
  }

  private drawClouds(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';

    // Cloud 1
    this.drawCloud(ctx, 150, 80, 80);

    // Cloud 2
    this.drawCloud(ctx, 400, 120, 100);

    // Cloud 3
    this.drawCloud(ctx, 800, 60, 90);

    // Cloud 4
    this.drawCloud(ctx, 1000, 140, 70);
  }

  private drawCloud(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
    ctx.beginPath();
    ctx.arc(x, y, size * 0.5, 0, Math.PI * 2);
    ctx.arc(x + size * 0.5, y, size * 0.6, 0, Math.PI * 2);
    ctx.arc(x + size * 0.9, y, size * 0.4, 0, Math.PI * 2);
    ctx.arc(x + size * 0.45, y - size * 0.3, size * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
}
