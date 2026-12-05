window.SiloGame = window.SiloGame || {};

window.SiloGame.Player = class Player {
  /**
   * @param {number} startX
   * @param {number} startY
   */
  constructor(startX, startY) {
    this.startX = startX;
    this.startY = startY;
    this.width = 30;
    this.height = 52;

    this.moveSpeed = 215;
    this.climbSpeed = 165;
    this.gravity = 980;
    this.maxFallSpeed = 540;

    this.maxHealth = 100;
    this.reset();
  }

  reset() {
    this.x = this.startX;
    this.y = this.startY;
    this.vx = 0;
    this.vy = 0;
    this.facing = 1; // 1 = right, -1 = left
    this.onGround = false;
    this.onLadder = false;
    this.activeLadder = null;
    this.health = this.maxHealth;
    this.animTime = 0;
    this.walkDistance = 0;
    this.isMoving = false;
    this.isClimbing = false;
    this.isInteracting = false;
    this.celebrating = false;
  }

  /**
   * Axis-Aligned Bounding Box overlap check.
   * @param {{x:number, y:number, width:number, height:number}} a
   * @param {{x:number, y:number, width:number, height:number}} b
   * @returns {boolean}
   */
  static rectsOverlap(a, b) {
    return (
      a.x < b.x + b.width &&
      a.x + a.width > b.x &&
      a.y < b.y + b.height &&
      a.y + a.height > b.y
    );
  }

  getRect() {
    return {
      x: this.x,
      y: this.y,
      width: this.width,
      height: this.height
    };
  }

  /**
   * Updates player physics, ladder traversal, and rectangle collisions.
   * @param {number} dt Delta time in seconds.
   * @param {object} input Current input flags.
   * @param {object} world Level collision geometry.
   */
  update(dt, input, world) {
    this.animTime += dt;

    if (this.celebrating) {
      this.vx = 0;
      this.vy = 0;
      this.isMoving = false;
      this.isClimbing = false;
      return;
    }

    const moveLeft = Boolean(input.left);
    const moveRight = Boolean(input.right);
    const moveUp = Boolean(input.up);
    const moveDown = Boolean(input.down);

    let horizontalDir = 0;
    if (moveLeft) horizontalDir -= 1;
    if (moveRight) horizontalDir += 1;

    if (horizontalDir !== 0) {
      this.facing = horizontalDir;
    }

    // Check ladder proximity using player's body + slight vertical reach for top entry
    const ladderProbe = {
      x: this.x + 4,
      y: this.y + 4,
      width: this.width - 8,
      height: this.height + 6
    };
    const overlappingLadder = world.ladders.find((lad) =>
      Player.rectsOverlap(ladderProbe, lad)
    ) || null;

    // Enter ladder climbing when pressing Up/Down on a ladder
    if (overlappingLadder && (moveUp || moveDown)) {
      const playerBottom = this.y + this.height;
      const atTopStanding =
        this.onGround &&
        moveDown &&
        playerBottom <= overlappingLadder.y + 12;
      const canClimbUp =
        moveUp && playerBottom > overlappingLadder.y + 2;
      const canClimbDownMidLadder =
        moveDown && playerBottom < overlappingLadder.y + overlappingLadder.height - 2;

      if (atTopStanding || canClimbUp || canClimbDownMidLadder) {
        this.onLadder = true;
        this.activeLadder = overlappingLadder;
        this.vy = 0;
      }
    }

    // Disengage ladder if no longer overlapping it
    if (this.onLadder) {
      if (!overlappingLadder) {
        this.onLadder = false;
        this.activeLadder = null;
      } else {
        this.activeLadder = overlappingLadder;
      }
    }

    // Horizontal Movement + Wall / Solid Block AABB Collision
    const prevX = this.x;
    const speedFactor = this.onLadder ? 0.55 : 1;
    this.vx = horizontalDir * this.moveSpeed * speedFactor;
    this.x += this.vx * dt;

    // Gentle centering onto ladder while actively climbing vertically
    if (this.onLadder && (moveUp || moveDown) && horizontalDir === 0 && this.activeLadder) {
      const ladderCenter = this.activeLadder.x + this.activeLadder.width / 2;
      const playerCenter = this.x + this.width / 2;
      const diff = ladderCenter - playerCenter;
      this.x += Math.sign(diff) * Math.min(Math.abs(diff), 120 * dt);
    }

    // Resolve horizontal solid collisions
    for (const solid of world.solids) {
      if (Player.rectsOverlap(this.getRect(), solid)) {
        if (this.vx > 0) {
          this.x = solid.x - this.width;
        } else if (this.vx < 0) {
          this.x = solid.x + solid.width;
        }
      }
    }

    // Clamp to playable bounds horizontally
    if (this.x < world.bounds.left) this.x = world.bounds.left;
    if (this.x + this.width > world.bounds.right) {
      this.x = world.bounds.right - this.width;
    }

    this.walkDistance += Math.abs(this.x - prevX);
    this.isMoving = Math.abs(this.x - prevX) > 0.1;

    // Vertical Movement (Ladder Climbing or Gravity)
    const prevY = this.y;
    const prevBottom = prevY + this.height;
    this.onGround = false;
    this.isClimbing = false;

    if (this.onLadder && this.activeLadder) {
      let verticalDir = 0;
      if (moveUp) verticalDir -= 1;
      if (moveDown) verticalDir += 1;

      this.vy = verticalDir * this.climbSpeed;
      this.y += this.vy * dt;
      this.isClimbing = verticalDir !== 0;

      // Top of ladder: step cleanly onto upper walkway when climbing up past ladder top
      if (moveUp && this.y + this.height <= this.activeLadder.y + 4) {
        this.y = this.activeLadder.y - this.height;
        this.onLadder = false;
        this.onGround = true;
        this.vy = 0;
      }

      // Bottom of ladder: land on floor
      if (this.y + this.height >= this.activeLadder.y + this.activeLadder.height) {
        this.y = this.activeLadder.y + this.activeLadder.height - this.height;
        if (moveDown) {
          this.onLadder = false;
          this.onGround = true;
          this.vy = 0;
        }
      }
    } else {
      // Apply gravity
      this.vy = Math.min(this.vy + this.gravity * dt, this.maxFallSpeed);
      this.y += this.vy * dt;
    }

    // Resolve solid floor/ceiling collisions
    for (const solid of world.solids) {
      if (Player.rectsOverlap(this.getRect(), solid)) {
        if (this.vy >= 0 && prevBottom <= solid.y + 10) {
          this.y = solid.y - this.height;
          this.vy = 0;
          this.onGround = true;
          this.onLadder = false;
        } else if (this.vy < 0 && prevY >= solid.y + solid.height - 10) {
          this.y = solid.y + solid.height;
          this.vy = 0;
        }
      }
    }

    // Resolve one-way catwalk platforms when falling/walking (not climbing down through ladder)
    if (!this.onLadder && this.vy >= 0) {
      const newBottom = this.y + this.height;
      for (const plat of world.platforms) {
        const horizOverlap =
          this.x + this.width > plat.x + 2 && this.x < plat.x + plat.width - 2;
        if (horizOverlap && prevBottom <= plat.y + 8 && newBottom >= plat.y) {
          this.y = plat.y - this.height;
          this.vy = 0;
          this.onGround = true;
        }
      }
    }

    // Clamp to ceiling and floor bounds
    if (this.y < world.bounds.top) {
      this.y = world.bounds.top;
      this.vy = 0;
    }
    if (this.y + this.height > world.bounds.bottom) {
      this.y = world.bounds.bottom - this.height;
      this.vy = 0;
      this.onGround = true;
      this.onLadder = false;
    }
  }

  /**
   * Draws the pixel-art industrial technician character.
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    const px = Math.round(this.x);
    const py = Math.round(this.y);

    // Subtle ground shadow when grounded or near floor
    ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
    ctx.fillRect(px + 3, py + this.height - 2, this.width - 6, 4);

    ctx.save();

    if (this.onLadder) {
      this.renderClimbingSprite(ctx, px, py);
    } else {
      // Flip horizontally around center when facing left
      if (this.facing === -1) {
        ctx.translate(px + this.width, py);
        ctx.scale(-1, 1);
      } else {
        ctx.translate(px, py);
      }
      this.renderStandingOrWalkingSprite(ctx);
    }

    ctx.restore();
  }

  renderStandingOrWalkingSprite(ctx) {
    const walkPhase = this.isMoving ? Math.sin(this.animTime * 13) : 0;
    const bobY = this.isMoving
      ? Math.round(Math.abs(Math.sin(this.animTime * 13)) * -2)
      : Math.round(Math.sin(this.animTime * 3) * 0.8);

    const legOffsetA = this.isMoving ? Math.round(walkPhase * 4) : 0;
    const legOffsetB = this.isMoving ? Math.round(-walkPhase * 4) : 0;
    const armSwing = this.isMoving ? Math.round(-walkPhase * 3) : 0;

    // Boots & legs
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(7 + legOffsetA, 38, 6, 10);
    ctx.fillRect(17 + legOffsetB, 38, 6, 10);

    // Steel-toe boots
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(6 + legOffsetA, 47, 8, 5);
    ctx.fillRect(16 + legOffsetB, 47, 8, 5);
    ctx.fillStyle = "#475569";
    ctx.fillRect(11 + legOffsetA, 48, 3, 2);
    ctx.fillRect(21 + legOffsetB, 48, 3, 2);

    // Back arm
    ctx.fillStyle = "#1d4ed8";
    ctx.fillRect(4 - armSwing, 23 + bobY, 5, 12);
    ctx.fillStyle = "#f1c27d";
    ctx.fillRect(4 - armSwing, 34 + bobY, 4, 3);

    // Torso (industrial navy coveralls + safety vest stripes)
    ctx.fillStyle = "#1e3a8a";
    ctx.fillRect(7, 21 + bobY, 16, 18);

    // High-vis orange vest & reflective stripe
    ctx.fillStyle = "#ea580c";
    ctx.fillRect(8, 22 + bobY, 14, 12);
    ctx.fillStyle = "#fde047";
    ctx.fillRect(8, 28 + bobY, 14, 2);

    // Toolbelt & buckle
    ctx.fillStyle = "#451a03";
    ctx.fillRect(7, 35 + bobY, 16, 3);
    ctx.fillStyle = "#fbbf24";
    ctx.fillRect(14, 35 + bobY, 4, 3);

    // Head & neck
    ctx.fillStyle = "#f1c27d";
    ctx.fillRect(9, 10 + bobY, 13, 11);
    // Eye / protective goggles
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(17, 13 + bobY, 5, 4);
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(18, 14 + bobY, 3, 2);

    // Hard hat
    ctx.fillStyle = "#f59e0b";
    ctx.fillRect(7, 4 + bobY, 17, 7);
    ctx.fillRect(9, 2 + bobY, 12, 3);
    // Hard hat brim
    ctx.fillStyle = "#d97706";
    ctx.fillRect(6, 9 + bobY, 20, 3);
    // Headlamp on front of hard hat
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(21, 5 + bobY, 3, 4);
    ctx.fillStyle = "#fef08a";
    ctx.fillRect(23, 6 + bobY, 2, 2);

    // Front arm
    ctx.fillStyle = "#2563eb";
    ctx.fillRect(19 + armSwing, 23 + bobY, 5, 12);
    ctx.fillStyle = "#f1c27d";
    ctx.fillRect(20 + armSwing, 34 + bobY, 4, 3);
  }

  renderClimbingSprite(ctx, px, py) {
    const climbStep = this.isClimbing ? Math.sin(this.animTime * 14) : 0;
    const leftLift = climbStep > 0 ? -3 : 0;
    const rightLift = climbStep <= 0 ? -3 : 0;

    // Legs alternating on ladder rungs
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(7, 38 + leftLift, 6, 11);
    ctx.fillRect(17, 38 + rightLift, 6, 11);
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(7, 47 + leftLift, 6, 4);
    ctx.fillRect(17, 47 + rightLift, 6, 4);

    // Back of coveralls & orange vest
    ctx.fillStyle = "#1e3a8a";
    ctx.fillRect(7, 21, 16, 18);
    ctx.fillStyle = "#ea580c";
    ctx.fillRect(8, 22, 14, 12);
    ctx.fillStyle = "#fde047";
    ctx.fillRect(8, 28, 14, 2);

    // Reaching arms alternating
    ctx.fillStyle = "#2563eb";
    ctx.fillRect(4, 15 + rightLift, 4, 13);
    ctx.fillRect(22, 15 + leftLift, 4, 13);
    ctx.fillStyle = "#f1c27d";
    ctx.fillRect(4, 13 + rightLift, 4, 3);
    ctx.fillRect(22, 13 + leftLift, 4, 3);

    // Head from back + hard hat
    ctx.fillStyle = "#d99b66";
    ctx.fillRect(9, 11, 12, 10);
    ctx.fillStyle = "#f59e0b";
    ctx.fillRect(7, 4, 16, 8);
    ctx.fillRect(9, 2, 12, 3);
    ctx.fillStyle = "#d97706";
    ctx.fillRect(6, 10, 18, 2);
  }
};
