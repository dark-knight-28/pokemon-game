// Mobile Touch Controls
console.log('🎮 Mobile Controls VERSION 2 LOADED - Haptic Feedback');

class MobileControls {
  constructor() {
    this.activeKeys = new Set();
    this.touchMapping = new Map();
    this.init();
  }

  init() {
    // Get all control buttons
    const controlButtons = document.querySelectorAll('.dpad-btn, .action-btn');

    controlButtons.forEach(button => {
      const key = button.getAttribute('data-key');

      // Touch start - simulate key press
      button.addEventListener('touchstart', (e) => {
        e.preventDefault();
        e.stopPropagation();

        // Haptic feedback for mobile devices
        if (navigator.vibrate) {
          navigator.vibrate(10);
        }

        // Track which touch is controlling which button
        if (e.touches.length > 0) {
          const touch = e.touches[0];
          this.touchMapping.set(touch.identifier, key);
        }

        if (!this.activeKeys.has(key)) {
          this.activeKeys.add(key);
          this.simulateKeyPress(key, true);
        }
      }, { passive: false });

      // Touch end - simulate key release
      button.addEventListener('touchend', (e) => {
        e.preventDefault();
        e.stopPropagation();

        // Remove touch mapping
        if (e.changedTouches.length > 0) {
          const touch = e.changedTouches[0];
          this.touchMapping.delete(touch.identifier);
        }

        this.activeKeys.delete(key);
        this.simulateKeyPress(key, false);
      }, { passive: false });

      // Touch cancel - same as touch end
      button.addEventListener('touchcancel', (e) => {
        e.preventDefault();

        if (e.changedTouches.length > 0) {
          const touch = e.changedTouches[0];
          this.touchMapping.delete(touch.identifier);
        }

        this.activeKeys.delete(key);
        this.simulateKeyPress(key, false);
      }, { passive: false });

      // Prevent context menu on long press
      button.addEventListener('contextmenu', (e) => {
        e.preventDefault();
      });

      // Mouse events for testing on desktop
      button.addEventListener('mousedown', (e) => {
        e.preventDefault();
        if (!this.activeKeys.has(key)) {
          this.activeKeys.add(key);
          this.simulateKeyPress(key, true);
        }
      });

      button.addEventListener('mouseup', (e) => {
        e.preventDefault();
        this.activeKeys.delete(key);
        this.simulateKeyPress(key, false);
      });

      button.addEventListener('mouseleave', (e) => {
        if (this.activeKeys.has(key)) {
          this.activeKeys.delete(key);
          this.simulateKeyPress(key, false);
        }
      });
    });

    // Prevent default touch behaviors on the entire document
    document.addEventListener('touchmove', (e) => {
      // Only prevent default if touch started on a control button
      if (e.target.closest('#mobile-controls')) {
        e.preventDefault();
      }
    }, { passive: false });

    console.log('✅ Mobile controls initialized');
  }

  simulateKeyPress(key, isPressed) {
    // Dispatch keyboard event to the window
    const eventType = isPressed ? 'keydown' : 'keyup';
    const event = new KeyboardEvent(eventType, {
      key: key,
      code: this.getKeyCode(key),
      keyCode: this.getKeyCodeNumber(key),
      which: this.getKeyCodeNumber(key),
      bubbles: true,
      cancelable: true
    });

    window.dispatchEvent(event);

    // Also update the keys object if it exists (for game input handling)
    if (window.keys) {
      window.keys[key] = isPressed;
    }
  }

  getKeyCode(key) {
    const keyCodeMap = {
      'ArrowUp': 'ArrowUp',
      'ArrowDown': 'ArrowDown',
      'ArrowLeft': 'ArrowLeft',
      'ArrowRight': 'ArrowRight',
      ' ': 'Space',
      'Escape': 'Escape'
    };
    return keyCodeMap[key] || key;
  }

  getKeyCodeNumber(key) {
    const keyCodeNumbers = {
      'ArrowUp': 38,
      'ArrowDown': 40,
      'ArrowLeft': 37,
      'ArrowRight': 39,
      ' ': 32,
      'Escape': 27
    };
    return keyCodeNumbers[key] || 0;
  }

  // Public method to check if a key is currently pressed
  isKeyPressed(key) {
    return this.activeKeys.has(key);
  }

  // Clean up method
  destroy() {
    this.activeKeys.clear();
    this.touchMapping.clear();
  }
}

// Initialize mobile controls when DOM is ready
let mobileControls;
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    mobileControls = new MobileControls();
  });
} else {
  mobileControls = new MobileControls();
}

// Make it globally accessible
window.mobileControls = mobileControls;
