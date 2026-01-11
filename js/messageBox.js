// messageBox.js
class MessageBox {
    constructor(x, y, width, height) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;

        this.visible = false;
        this.text = '';
    }

    show(text) {
        this.visible = true;
        this.text = text;
    }

    hide() {
        this.visible = false;
    }

    draw(ctx) {
      if (!this.visible) {
        return;
      }

      // Draw shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
      const shadowOffset = 4;
      if (typeof uiHelpers !== 'undefined') {
        uiHelpers.roundRect(ctx, this.x + shadowOffset, this.y + shadowOffset, this.width, this.height, 10);
        ctx.fill();
      } else {
        ctx.fillRect(this.x + shadowOffset, this.y + shadowOffset, this.width, this.height);
      }

      // Draw message box background with border
      ctx.fillStyle = 'rgba(20, 20, 40, 0.95)';
      if (typeof uiHelpers !== 'undefined') {
        uiHelpers.roundRect(ctx, this.x, this.y, this.width, this.height, 10);
        ctx.fill();

        // Border
        ctx.strokeStyle = '#4A90E2';
        ctx.lineWidth = 3;
        uiHelpers.roundRect(ctx, this.x, this.y, this.width, this.height, 10);
        ctx.stroke();
      } else {
        ctx.fillRect(this.x, this.y, this.width, this.height);
      }

      // Draw text with better styling
      ctx.fillStyle = 'white';
      ctx.font = '16px Arial';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
      ctx.shadowBlur = 4;

      const lines = this.text.split('\n');
      const lineHeight = 24;
      let textY = this.y + 30;

      lines.forEach(line => {
        ctx.fillText(line, this.x + 15, textY);
        textY += lineHeight;
      });

      ctx.shadowBlur = 0;

      // Draw cursor indicator
      if (Math.floor(Date.now() / 500) % 2 === 0) {
        ctx.fillStyle = '#4A90E2';
        ctx.beginPath();
        ctx.moveTo(this.x + this.width - 25, this.y + this.height - 20);
        ctx.lineTo(this.x + this.width - 15, this.y + this.height - 20);
        ctx.lineTo(this.x + this.width - 20, this.y + this.height - 12);
        ctx.fill();
      }
    }
}