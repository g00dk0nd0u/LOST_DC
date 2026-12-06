export class Rain {
  private readonly ctx: CanvasRenderingContext2D;
  private tick = -1;
  constructor(private readonly canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext("2d")!;
    canvas.width = 256;
    canvas.height = 160;
  }
  draw(elapsed: number, visible: boolean, reduced: boolean) {
    this.canvas.hidden = !visible;
    if (!visible) return;
    const tick = reduced ? 0 : Math.floor(elapsed * 18);
    if (tick === this.tick) return;
    this.tick = tick;
    const { width, height } = this.canvas;
    this.ctx.clearRect(0, 0, width, height);
    for (let i = 0; i < 67; i++) {
      const y = (i * 61 + tick * (3 + (i % 7))) % height;
      const x = (((i * 71 - tick * 2) % width) + width) % width;
      this.ctx.fillStyle = i % 7 < 2 ? "#b9cde357" : "#8c9db13d";
      this.ctx.fillRect(x, y, 1, 5 + (i % 8));
      this.ctx.fillRect(x - 1, y + 3, 1, 2 + (i % 8));
    }
    if (!reduced && tick % 427 >= 424) {
      this.ctx.fillStyle = "#9db7df22";
      this.ctx.fillRect(0, 0, width, height);
    }
  }
}
