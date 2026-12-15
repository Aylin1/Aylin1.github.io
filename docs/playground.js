(() => {
  const revealAnchor = (hash) => {
    const target = document.getElementById(hash.slice(1));
    if (!target) return false;

    let opened = false;
    let ancestor = target.closest("details:not([open])");

    while (ancestor) {
      ancestor.open = true;
      opened = true;
      ancestor = ancestor.parentElement.closest("details:not([open])");
    }

    const roleDetails = target.querySelector(":scope > .home-timeline-details:not([open])");
    if (roleDetails) {
      roleDetails.open = true;
      opened = true;
    }

    return opened;
  };

  document.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest("a[href]");
    if (!link) return;
    const url = new URL(link.href, window.location.href);

    if (url.origin === window.location.origin && url.pathname === window.location.pathname &&
        url.search === window.location.search && url.hash) {
      revealAnchor(url.hash);
    }
  });

  const revealCurrentAnchor = () => {
    if (window.location.hash && revealAnchor(window.location.hash)) {
      document.getElementById(window.location.hash.slice(1)).scrollIntoView();
    }
  };

  window.addEventListener("hashchange", revealCurrentAnchor);
  revealCurrentAnchor();

  const revealSections = document.querySelectorAll(
    ".toolkit-section > .section-title, .toolkit-section > .section-intro, .toolkit-card, " +
    "#projects, #projects + .section-intro, .project-category-title, .selected-project-card, " +
    "#experience > h2, #experience > .section-intro, .background-panel, #contact > h2, .contact-panel"
  );

  if (revealSections.length && "IntersectionObserver" in window) {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const animations = new Set();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        if (reducedMotion.matches || typeof entry.target.animate !== "function") return;

        const animation = entry.target.animate(
          [{ opacity: 0.2, transform: "translateY(20px)" }, { opacity: 1, transform: "translateY(0)" }],
          { duration: 650, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
        );
        animations.add(animation);
        animation.addEventListener("finish", () => animations.delete(animation));
      });
    }, { threshold: 0.05 });

    reducedMotion.addEventListener("change", () => {
      if (reducedMotion.matches) {
        animations.forEach((animation) => animation.cancel());
        animations.clear();
      }
    });
    revealSections.forEach((section) => observer.observe(section));
  }

  const heroRole = document.querySelector(".hero-role-text");

  if (heroRole) {
    const text = heroRole.textContent;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let length = reducedMotion.matches ? text.length : 0;
    let timer;

    const step = () => {
      length += 1;
      heroRole.textContent = text.slice(0, length);
      if (length < text.length) {
        timer = window.setTimeout(step, 85);
      }
    };

    const updateAnimation = () => {
      window.clearTimeout(timer);
      if (reducedMotion.matches) {
        length = text.length;
        heroRole.textContent = text;
      } else if (!document.hidden && length < text.length) {
        timer = window.setTimeout(step, 85);
      }
    };

    heroRole.textContent = text.slice(0, length);
    reducedMotion.addEventListener("change", updateAnimation);
    document.addEventListener("visibilitychange", updateAnimation);
    updateAnimation();
  }

  const fitDemo = document.querySelector('[data-widget="line-fit"]');

  if (fitDemo) {
    const points = [
      [0.8, 5.1],
      [1.8, 7.3],
      [2.7, 8.4],
      [3.6, 10.7],
      [4.5, 11.3],
      [5.3, 14.4],
      [6.4, 14.7],
      [7.2, 17.1],
      [8.2, 17.3],
      [9.2, 20],
    ];
    const slope = fitDemo.querySelector("#fit-slope");
    const intercept = fitDemo.querySelector("#fit-intercept");
    const slopeValue = fitDemo.querySelector("#fit-slope-value");
    const interceptValue = fitDemo.querySelector("#fit-intercept-value");
    const errorValue = fitDemo.querySelector("#fit-error");
    const line = fitDemo.querySelector("#fit-line");
    const reset = fitDemo.querySelector("#fit-reset");
    const scaleX = (value) => 58 + value * 56.2;
    const scaleY = (value) => 24 + ((25 - value) / 25) * 276;

    const updateFit = () => {
      const currentSlope = Number(slope.value);
      const currentIntercept = Number(intercept.value);
      const firstPoint = `M${scaleX(0)} ${scaleY(currentIntercept)}`;
      const lastPoint = `L${scaleX(10)} ${scaleY(currentSlope * 10 + currentIntercept)}`;
      const squaredError = points.reduce((total, [x, observed]) => {
        const difference = currentSlope * x + currentIntercept - observed;
        return total + difference * difference;
      }, 0);

      line.setAttribute("d", `${firstPoint} ${lastPoint}`);
      slopeValue.value = currentSlope.toFixed(1);
      interceptValue.value = currentIntercept.toFixed(1);
      errorValue.value = Math.sqrt(squaredError / points.length).toFixed(2);
    };

    slope.addEventListener("input", updateFit);
    intercept.addEventListener("input", updateFit);
    reset.addEventListener("click", () => {
      slope.value = "1.4";
      intercept.value = "4";
      updateFit();
    });
    updateFit();
  }

  const pixelDemo = document.querySelector('[data-widget="pixel-walker"]');

  if (pixelDemo) {
    const world = pixelDemo.querySelector("#pixel-world");
    const walker = pixelDemo.querySelector("#pixel-walker");
    const status = pixelDemo.querySelector("#pixel-status");
    const position = { x: 5, y: 3 };
    const columns = 12;
    const rows = 8;

    const renderPosition = () => {
      walker.style.left = `${((position.x + 0.5) / columns) * 100}%`;
      walker.style.top = `${((position.y + 0.5) / rows) * 100}%`;
      status.textContent = `Your explorer is on tile ${position.x + 1}, row ${position.y + 1}.`;
    };

    const move = (direction) => {
      if (direction === "up") position.y = Math.max(0, position.y - 1);
      if (direction === "down") position.y = Math.min(rows - 1, position.y + 1);
      if (direction === "left") position.x = Math.max(0, position.x - 1);
      if (direction === "right") position.x = Math.min(columns - 1, position.x + 1);
      renderPosition();
    };

    const keyDirections = {
      arrowup: "up",
      w: "up",
      arrowdown: "down",
      s: "down",
      arrowleft: "left",
      a: "left",
      arrowright: "right",
      d: "right",
    };

    world.addEventListener("keydown", (event) => {
      const direction = keyDirections[event.key.toLowerCase()];
      if (direction) {
        event.preventDefault();
        move(direction);
      }
    });

    pixelDemo.querySelectorAll("[data-move]").forEach((button) => {
      button.addEventListener("click", () => move(button.dataset.move));
    });

    renderPosition();
  }

  const jellyfishDemo = document.querySelector('[data-widget="ascii-jellyfish"]');

  if (jellyfishDemo) {
    const canvas = jellyfishDemo.querySelector("#jellyfish-canvas");
    const toggle = jellyfishDemo.querySelector("#jellyfish-toggle");
    const status = jellyfishDemo.querySelector("#jellyfish-status");
    const select = jellyfishDemo.querySelector("#creature-select");
    const follow = jellyfishDemo.querySelector("#creature-follow");
    const grab = jellyfishDemo.querySelector("#creature-grab");
    const follower = jellyfishDemo.querySelector("#creature-follower");
    const scene = canvas.getContext("2d");
    const artwork = document.createElement("canvas");
    const context = artwork.getContext("2d");
    const followerContext = follower ? follower.getContext("2d") : null;

    if (!scene || !context || (follower && !followerContext)) {
      if (toggle) toggle.disabled = true;
      if (select) select.disabled = true;
      if (follow) follow.disabled = true;
      if (grab) grab.disabled = true;
      if (status) {
        status.classList.remove("visually-hidden");
        status.textContent = "Canvas animation is not available in this browser.";
      }
    } else {
      const glyphs = " .:-=+*#%@";
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let width = 0;
      let height = 0;
      let elapsed = 0;
      let previousTime = 0;
      let lastDraw = 0;
      let frameId = 0;
      let playing = !reducedMotion;
      let following = false;
      let creature = select ? select.value : "jellyfish";
      const frameInterval = 1000 / 24;

      const draw = (time) => {
        if (!width || !height) return;

        scene.clearRect(0, 0, width, height);
        context.clearRect(0, 0, width, height);

        const columns = Math.max(24, Math.floor(width / 7.4));
        const rows = Math.max(18, Math.floor(height / 13));
        const cellWidth = width / columns;
        const cellHeight = height / rows;
        context.font = `${Math.max(7, cellHeight * 0.82)}px monospace`;
        context.textAlign = "center";
        context.textBaseline = "middle";
        const centerX = 0.5 + Math.sin(time * 0.22) * 0.025;
        const pulse = 1 + Math.sin(time * 1.35) * 0.04;
        const bellWidth = 0.27 * pulse;
        const bellHeight = 0.22 * pulse;
        const bellTop = 0.12 + Math.sin(time * 0.8) * 0.012;
        const bellBottom = bellTop + bellHeight;
        const tentacleCount = 9;
        const columnStep = 1 / columns;

        for (let row = 0; row < rows; row += 1) {
          const y = (row + 0.5) / rows;

          for (let column = 0; column < columns; column += 1) {
            const x = (column + 0.5) / columns;
            const u = (x - centerX) / bellWidth;
            let level = -1;
            let hue = 185;
            let saturation = 92;
            let lightness = 0;

            if (creature === "jellyfish" && Math.abs(u) <= 1) {
              const dome = Math.sqrt(1 - u * u);
              const upperEdge = bellTop + bellHeight * (1 - dome);

              if (y >= upperEdge && y <= bellBottom) {
                const shimmer = (Math.sin(u * 18 + time * 1.4) + Math.sin(y * 36 - time)) * 0.5;
                const rim = Math.abs(y - bellBottom) < 0.025 ? 0.2 : 0;
                level = 0.46 + (shimmer + 1) * 0.19 + rim;
                hue = 28 + (Math.sin(u * 5 + y * 12 + time * 0.25) + 1) * 82;
              }
            }

            if (creature === "jellyfish" && y > bellBottom) {
              const progress = (y - bellBottom) / 0.52;

              if (progress <= 1) {
                for (let strand = 0; strand < tentacleCount; strand += 1) {
                  const anchor = centerX + (strand - (tentacleCount - 1) / 2) * 0.042 * pulse;
                  const sway = Math.sin(progress * 8 + strand * 1.5 + time * 1.25) * (0.009 + progress * 0.024);
                  const ripple = Math.sin(progress * 17 - time * 0.7 + strand) * 0.006;
                  const distance = Math.abs(x - anchor - sway - ripple);

                  if (distance < columnStep * 0.55) {
                    level = Math.max(level, 0.58 + (Math.sin(progress * 14 + strand + time) + 1) * 0.19);
                    hue = 175 + strand * 13 + Math.sin(time + progress * 5) * 16;
                  }
                }
              }
            }

            if (creature === "cat") {
              const animalX = (x - centerX) / 0.33;
              const animalY = (y - 0.48 - Math.sin(time * 1.2) * 0.012) / 0.37;
              const ellipse = (cx, cy, rx, ry) =>
                ((animalX - cx) / rx) ** 2 + ((animalY - cy) / ry) ** 2 < 1;
              const face = ellipse(0, -0.15, 0.72, 0.56);
              const body = ellipse(0, 0.55, 0.52, 0.43);
              const ears = animalY > -0.95 && animalY < -0.3 &&
                Math.abs(Math.abs(animalX) - 0.56) < (animalY + 0.95) * 0.46;
              const paws = ellipse(-0.41, 0.78, 0.2, 0.15) || ellipse(0.41, 0.78, 0.2, 0.15);

              if (face || body || ears || paws) {
                level = 0.65 + 0.2 * (Math.sin(animalX * 16 + animalY * 13 + time) + 1) / 2;
                hue = 34;
                saturation = 88;
                lightness = 65;
              }
            }

            if (level > 0.1) {
              const glyph = glyphs[Math.min(glyphs.length - 1, Math.floor(level * (glyphs.length - 1)))];

              if (glyph !== " ") {
                context.fillStyle = `hsl(${hue}, ${saturation}%, ${lightness || 38 + level * 27}%)`;
                context.fillText(glyph, (column + 0.5) * cellWidth, (row + 0.5) * cellHeight);
              }
            }
          }
        }

        if (creature === "cat") {
          const faceY = 0.48 + Math.sin(time * 1.2) * 0.012;
          const blinking = Math.sin(time * 0.75) > 0.985;
          context.font = `bold ${Math.max(9, width * 0.045)}px monospace`;
          context.fillStyle = "#1b263b";
          context.fillText(blinking ? "-" : "o", (centerX - 0.102) * width, (faceY - 0.074) * height);
          context.fillText(blinking ? "-" : "o", (centerX + 0.102) * width, (faceY - 0.074) * height);
          context.fillStyle = "#ffb5c5";
          context.fillText("w", centerX * width, (faceY + 0.022) * height);
        }

        scene.drawImage(artwork, 0, 0, width, height);
        if (following && follower && followerContext) {
          followerContext.clearRect(0, 0, follower.width, follower.height);
          followerContext.drawImage(
            artwork, artwork.width * 0.15, artwork.height * 0.08,
            artwork.width * 0.7, artwork.height * 0.84,
            0, 0, follower.width, follower.height
          );
        }
      };

      const resize = () => {
        const bounds = canvas.getBoundingClientRect();
        const scale = Math.min(window.devicePixelRatio || 1, 2);

        if (!bounds.width || !bounds.height) return;

        width = bounds.width;
        height = bounds.height;
        canvas.width = Math.round(width * scale);
        canvas.height = Math.round(height * scale);
        artwork.width = canvas.width;
        artwork.height = canvas.height;
        scene.setTransform(scale, 0, 0, scale, 0, 0);
        context.setTransform(scale, 0, 0, scale, 0, 0);
        draw(elapsed);
      };

      const animate = (timestamp) => {
        if (!playing) return;

        if (previousTime) elapsed += Math.min((timestamp - previousTime) / 1000, 0.05);
        previousTime = timestamp;

        if (timestamp - lastDraw >= frameInterval) {
          lastDraw = timestamp;
          draw(elapsed);
        }

        frameId = window.requestAnimationFrame(animate);
      };

      const setPlaying = (shouldPlay) => {
        playing = shouldPlay;
        if (toggle) toggle.textContent = playing ? "Pause animation" : "Play animation";
        if (status) status.textContent = playing ? "Animation playing." : "Animation paused.";

        if (playing) {
          previousTime = 0;
          frameId = window.requestAnimationFrame(animate);
        } else {
          window.cancelAnimationFrame(frameId);
        }
      };

      if (toggle) toggle.addEventListener("click", () => setPlaying(!playing));

      if (select) {
        select.addEventListener("change", () => {
          creature = select.value;
          if (grab) grab.setAttribute("aria-label", `Make the ASCII ${creature} follow your pointer`);
          if (status) status.textContent = `${select.options[select.selectedIndex].text} selected.`;
          draw(elapsed);
        });
      }

      if (grab && follow && follower && followerContext) {
        const setFollowing = (enabled) => {
          following = enabled;
          grab.setAttribute("aria-pressed", String(enabled));
          follow.hidden = !enabled;
          follower.hidden = !enabled;
          const creatureName = creature === "jellyfish" ? "jellyfish" : "cat";
          if (status) {
            status.textContent = enabled
              ? `Move your pointer or touch the page to bring the ${creatureName} along. Press Escape to return it.`
              : `Click the ${creatureName} to make it follow you.`;
          }
          if (enabled) draw(elapsed);
        };

        const moveFollower = (event) => {
          if (!following) return;
          follower.hidden = false;
          const x = Math.max(0, Math.min(event.clientX + 8, window.innerWidth - follower.offsetWidth));
          const y = Math.max(0, Math.min(event.clientY + 8, window.innerHeight - follower.offsetHeight));
          follower.style.transform = `translate(${x}px, ${y}px)`;
        };

        grab.addEventListener("click", (event) => {
          if (following) {
            setFollowing(false);
            return;
          }

          setFollowing(true);
          const bounds = grab.getBoundingClientRect();
          moveFollower(event.detail ? event : {
            clientX: bounds.left + bounds.width / 2,
            clientY: bounds.top + bounds.height / 2,
          });
        });
        follow.addEventListener("click", () => setFollowing(false));
        window.addEventListener("pointermove", moveFollower);
        window.addEventListener("pointerdown", moveFollower);
        document.addEventListener("keydown", (event) => {
          if (event.key === "Escape" && following) setFollowing(false);
        });
      }

      if ("ResizeObserver" in window) {
        new ResizeObserver(resize).observe(canvas);
      } else {
        window.addEventListener("resize", resize);
      }

      resize();

      if (playing) {
        frameId = window.requestAnimationFrame(animate);
      } else {
        if (toggle) toggle.textContent = "Play animation";
        if (status) status.textContent = "Animation paused to respect your reduced-motion preference.";
      }
    }
  }

  const networkCanvas = document.querySelector("#network-background");

  if (networkCanvas instanceof HTMLCanvasElement) {
    const context = networkCanvas.getContext("2d");

    if (context) {
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const points = [];
      let width = 0;
      let height = 0;
      let animationFrame = 0;
      let resizeFrame = 0;
      let previousFrame = 0;

      const draw = (animatePoints) => {
        context.clearRect(0, 0, width, height);
        const connectionDistance = Math.min(175, Math.max(130, width * 0.15));

        for (let index = 0; index < points.length; index += 1) {
          const point = points[index];

          if (animatePoints) {
            point.x += point.vx;
            point.y += point.vy;
            if (point.x < 0) point.x += width;
            if (point.x > width) point.x -= width;
            if (point.y < 0) point.y += height;
            if (point.y > height) point.y -= height;
          }

          for (let neighbor = index + 1; neighbor < points.length; neighbor += 1) {
            const other = points[neighbor];
            const deltaX = point.x - other.x;
            const deltaY = point.y - other.y;
            const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

            if (distance < connectionDistance) {
              const opacity = (1 - distance / connectionDistance) * 0.28;
              context.beginPath();
              context.moveTo(point.x, point.y);
              context.lineTo(other.x, other.y);
              context.strokeStyle = `rgba(111, 153, 222, ${opacity})`;
              context.lineWidth = 0.7;
              context.stroke();
            }
          }

          context.beginPath();
          context.arc(point.x, point.y, point.radius, 0, Math.PI * 2);
          context.fillStyle = index % 7 === 0
            ? "rgba(91, 202, 255, 0.9)"
            : "rgba(190, 207, 255, 0.74)";
          context.fill();
        }
      };

      const resize = () => {
        width = window.innerWidth;
        height = window.innerHeight;
        const scale = Math.min(window.devicePixelRatio || 1, 1.5);
        networkCanvas.width = Math.round(width * scale);
        networkCanvas.height = Math.round(height * scale);
        context.setTransform(scale, 0, 0, scale, 0, 0);

        const pointCount = Math.min(105, Math.max(30, Math.round(width * height / 9500)));
        points.length = 0;

        for (let index = 0; index < pointCount; index += 1) {
          points.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.26,
            vy: (Math.random() - 0.5) * 0.26,
            radius: Math.random() * 1.15 + 0.8,
          });
        }

        draw(false);
      };

      const stopAnimation = () => {
        if (animationFrame) {
          window.cancelAnimationFrame(animationFrame);
          animationFrame = 0;
        }
      };

      const animate = (timestamp) => {
        if (timestamp - previousFrame >= 33) {
          draw(true);
          previousFrame = timestamp;
        }

        animationFrame = window.requestAnimationFrame(animate);
      };

      const startAnimation = () => {
        if (!reducedMotion && !document.hidden && !animationFrame) {
          animationFrame = window.requestAnimationFrame(animate);
        }
      };

      const scheduleResize = () => {
        if (resizeFrame) window.cancelAnimationFrame(resizeFrame);
        resizeFrame = window.requestAnimationFrame(() => {
          resizeFrame = 0;
          resize();
        });
      };

      window.addEventListener("resize", scheduleResize, { passive: true });
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
          stopAnimation();
        } else {
          startAnimation();
        }
      });

      resize();
      startAnimation();
    }
  }
})();
