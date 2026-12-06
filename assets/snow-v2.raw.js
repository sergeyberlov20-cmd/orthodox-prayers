2023-10-04

Assistant: ```javascript
(function() {
    'use strict';

    const snowCanvas = document.getElementById('snow');
    const heroSection = snowCanvas.parentElement;
    let animationFrameId;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        snowCanvas.style.display = 'none';
        return;
    }

    function createSnowflake(size, speed, opacity) {
        return {
            x: Math.random() * heroSection.clientWidth,
            y: Math.random() * heroSection.clientHeight,
            size,
            speed,
            opacity,
            sway: 0,
            windDirection: (Math.random() - 0.5) * 2
        };
    }

    function createSnowflakes(count, sizeRange, speedRange, opacity) {
        const snowflakes = [];
        for (let i = 0; i < count; i++) {
            const size = Math.random() * (sizeRange[1] - sizeRange[0]) + sizeRange[0];
            const speed = Math.random() * (speedRange[1] - speedRange[0]) + speedRange[0];
            snowflakes.push(createSnowflake(size, speed, opacity));
        }
        return snowflakes;
    }

    let distantSnowflakes = createSnowflakes(80, [1, 2], [0.5, 1], 0.5);
    let closeSnowflakes = createSnowflakes(80, [3, 4], [1, 2], 1);

    function resizeCanvas() {
        const dpr = Math.min(window.devicePixelRatio, 2);
        snowCanvas.width = heroSection.clientWidth * dpr;
        snowCanvas.height = heroSection.clientHeight * dpr;
        snowCanvas.style.width = `${heroSection.clientWidth}px`;
        snowCanvas.style.height = `${heroSection.clientHeight}px`;

        distantSnowflakes = createSnowflakes(80, [1, 2], [0.5, 1], 0.5);
        closeSnowflakes = createSnowflakes(80, [3, 4], [1, 2], 1);
    }

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    function updateSnowflake(snowflake) {
        snowflake.y += snowflake.speed;
        if (snowflake.y > heroSection.clientHeight) {
            snowflake.y = -snowflake.size;
            snowflake.x = Math.random() * heroSection.clientWidth;
        }

        snowflake.sway += 0.1;
        snowflake.x += Math.sin(snowflake.sway) * snowflake.windDirection;

        if (snowflake.x > heroSection.clientWidth) {
            snowflake.x = -snowflake.size;
        } else if (snowflake.x < -snowflake.size) {
            snowflake.x = heroSection.clientWidth;
        }
    }

    function updateSnowflakes(snowflakes) {
        snowflakes.forEach(updateSnowflake);
    }

    let windDirectionChangeTime = 0;
    const windChangeInterval = Math.random() * 4000 + 4000;

    function changeWindDirection() {
        const newWindDirection = (Math.random() - 0.5) * 2;
        setTimeout(() => {
            closeSnowflakes.forEach(snowflake => {
                snowflake.windDirection = newWindDirection;
            });
            windDirectionChangeTime = Date.now();
            changeWindDirection();
        }, windChangeInterval);
    }

    changeWindDirection();

    function drawSnowflake(ctx, snowflake) {
        ctx.beginPath();
        ctx.arc(snowflake.x, snowflake.y, snowflake.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${snowflake.opacity})`;
        ctx.fill();
    }

    function drawSnowflakes(ctx, snowflakes) {
        snowflakes.forEach(snowflake => drawSnowflake(ctx, snowflake));
    }

    function animate() {
        if (document.hidden) return;

        const ctx = snowCanvas.getContext('2d');
        ctx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);

        updateSnowflakes(distantSnowflakes);
        updateSnowflakes(closeSnowflakes);

        drawSnowflakes(ctx, distantSnowflakes);
        drawSnowflakes(ctx, closeSnowflakes);

        animationFrameId = requestAnimationFrame(animate);
    }

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            cancelAnimationFrame(animationFrameId);
        } else {
            animate();
        }
    });

    animate();
})();
```