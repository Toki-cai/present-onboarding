/**
 * Present Onboarding - Guided Tour
 * Step-by-step tooltip tour with spotlight effect
 */

(function () {
  'use strict';

  // ==================== Onboarding Steps Configuration ====================
  const STEPS = [
    {
      target: '#prompt-area',
      title: 'AI 智能生成',
      desc: '输入你的演示文稿创意，AI 将自动帮你生成专业的幻灯片内容和设计。只需描述你想要的主题，剩下的交给 AI。',
      badge: '第 1 步',
      position: 'bottom', // tooltip appears below the target
    },
    {
      target: '#sources-btn',
      title: '添加参考资料',
      desc: '上传文档、链接或其他参考资料作为生成来源。AI 会基于这些素材，为你创建更加精准和相关的演示内容。',
      badge: '第 2 步',
      position: 'bottom',
    },
    {
      target: '#suggestions',
      title: '快速开始模板',
      desc: '不知道从哪里开始？选择一个常用场景快速开始：客户提案、项目汇报、文档转演示等，一键生成。',
      badge: '第 3 步',
      position: 'bottom',
    },
    {
      target: '#create-section',
      title: '从模板创建',
      desc: '浏览丰富的模板库，选择空白文稿、预设模板，或导入已有文件。多种风格任你挑选。',
      badge: '第 4 步',
      position: 'top',
    },
    {
      target: '#recent-section',
      title: '最近的文稿',
      desc: '这里显示你最近编辑的演示文稿，方便随时继续编辑。所有文稿自动保存在云端。',
      badge: '第 5 步',
      position: 'top',
    },
  ];

  // ==================== DOM Elements ====================
  const welcomeModal = document.getElementById('welcome-modal');
  const welcomeStart = document.getElementById('welcome-start');
  const welcomeSkip = document.getElementById('welcome-skip');
  const overlay = document.getElementById('onboarding-overlay');
  const canvas = document.getElementById('spotlight-canvas');
  const ctx = canvas.getContext('2d');
  const tooltip = document.getElementById('onboarding-tooltip');
  const tooltipTitle = document.getElementById('tooltip-title');
  const tooltipDesc = document.getElementById('tooltip-desc');
  const tooltipBadge = document.getElementById('tooltip-step-badge');
  const tooltipDots = document.getElementById('tooltip-dots');
  const tooltipArrow = document.getElementById('tooltip-arrow');
  const btnNext = document.getElementById('tooltip-next');
  const btnSkip = document.getElementById('tooltip-skip');

  let currentStep = 0;
  let highlightRing = null;

  // ==================== Initialize ====================
  function init() {
    // Show welcome modal after a brief delay
    setTimeout(() => {
      welcomeModal.classList.add('active');
    }, 600);

    // Event listeners
    welcomeStart.addEventListener('click', startTour);
    welcomeSkip.addEventListener('click', dismissAll);
    btnNext.addEventListener('click', nextStep);
    btnSkip.addEventListener('click', dismissAll);

    // Resize canvas
    resizeCanvas();
    window.addEventListener('resize', () => {
      resizeCanvas();
      if (overlay.classList.contains('active')) {
        renderStep(currentStep, false);
      }
    });
  }

  // ==================== Canvas ====================
  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function drawSpotlight(rect, animationProgress = 1) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw dark overlay
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Cut out spotlight area with rounded rect
    const padding = 8;
    const radius = 14;
    const x = rect.left - padding;
    const y = rect.top - padding;
    const w = rect.width + padding * 2;
    const h = rect.height + padding * 2;

    // Animated scale from center
    const scale = 0.8 + 0.2 * animationProgress;
    const cx = x + w / 2;
    const cy = y + h / 2;
    const sx = cx - (w * scale) / 2;
    const sy = cy - (h * scale) / 2;
    const sw = w * scale;
    const sh = h * scale;

    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';

    // Rounded rect path
    ctx.beginPath();
    ctx.moveTo(sx + radius, sy);
    ctx.lineTo(sx + sw - radius, sy);
    ctx.quadraticCurveTo(sx + sw, sy, sx + sw, sy + radius);
    ctx.lineTo(sx + sw, sy + sh - radius);
    ctx.quadraticCurveTo(sx + sw, sy + sh, sx + sw - radius, sy + sh);
    ctx.lineTo(sx + radius, sy + sh);
    ctx.quadraticCurveTo(sx, sy + sh, sx, sy + sh - radius);
    ctx.lineTo(sx, sy + radius);
    ctx.quadraticCurveTo(sx, sy, sx + radius, sy);
    ctx.closePath();
    ctx.fill();

    // Soft glow edge
    ctx.globalCompositeOperation = 'destination-out';
    const gradient = ctx.createRadialGradient(cx, cy, Math.max(sw, sh) * 0.4, cx, cy, Math.max(sw, sh) * 0.7);
    gradient.addColorStop(0, 'rgba(0,0,0,0.3)');
    gradient.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(sx - 40, sy - 40, sw + 80, sh + 80);

    ctx.restore();
  }

  // ==================== Highlight Ring ====================
  function showHighlightRing(rect) {
    if (!highlightRing) {
      highlightRing = document.createElement('div');
      highlightRing.className = 'highlight-ring';
      document.body.appendChild(highlightRing);
    }
    const padding = 8;
    highlightRing.style.left = (rect.left - padding) + 'px';
    highlightRing.style.top = (rect.top - padding) + 'px';
    highlightRing.style.width = (rect.width + padding * 2) + 'px';
    highlightRing.style.height = (rect.height + padding * 2) + 'px';
    highlightRing.style.display = 'block';
  }

  function hideHighlightRing() {
    if (highlightRing) {
      highlightRing.style.display = 'none';
    }
  }

  // ==================== Position Tooltip ====================
  function positionTooltip(rect, position) {
    const tooltipRect = tooltip.getBoundingClientRect();
    const gap = 16;
    let top, left;

    // Reset arrow classes
    tooltipArrow.className = 'tooltip-arrow';

    switch (position) {
      case 'bottom':
        top = rect.bottom + gap;
        left = rect.left + rect.width / 2 - tooltipRect.width / 2;
        tooltipArrow.classList.add('bottom');
        tooltipArrow.style.left = '40px';
        tooltipArrow.style.top = '-7px';
        tooltipArrow.style.right = '';
        tooltipArrow.style.bottom = '';
        break;
      case 'top':
        top = rect.top - tooltipRect.height - gap;
        left = rect.left + rect.width / 2 - tooltipRect.width / 2;
        tooltipArrow.classList.add('top');
        tooltipArrow.style.left = '40px';
        tooltipArrow.style.bottom = '-7px';
        tooltipArrow.style.top = '';
        tooltipArrow.style.right = '';
        break;
      case 'left':
        top = rect.top + rect.height / 2 - tooltipRect.height / 2;
        left = rect.left - tooltipRect.width - gap;
        tooltipArrow.classList.add('left');
        break;
      case 'right':
        top = rect.top + rect.height / 2 - tooltipRect.height / 2;
        left = rect.right + gap;
        tooltipArrow.classList.add('right');
        break;
    }

    // Keep tooltip within viewport
    const viewPadding = 16;
    if (left < viewPadding) left = viewPadding;
    if (left + tooltipRect.width > window.innerWidth - viewPadding) {
      left = window.innerWidth - tooltipRect.width - viewPadding;
    }
    if (top < viewPadding) top = viewPadding;
    if (top + tooltipRect.height > window.innerHeight - viewPadding) {
      top = window.innerHeight - tooltipRect.height - viewPadding;
    }

    // Adjust arrow horizontal position to point at center of target
    const targetCenter = rect.left + rect.width / 2;
    const arrowOffset = Math.max(24, Math.min(targetCenter - left, tooltipRect.width - 24));
    if (position === 'top' || position === 'bottom') {
      tooltipArrow.style.left = arrowOffset + 'px';
    }

    tooltip.style.top = top + 'px';
    tooltip.style.left = left + 'px';
  }

  // ==================== Render Step ====================
  function renderStep(index, animate = true) {
    const step = STEPS[index];
    const targetEl = document.querySelector(step.target);

    if (!targetEl) return;

    // Scroll target into view
    targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });

    // Small delay for scroll to settle
    setTimeout(() => {
      const rect = targetEl.getBoundingClientRect();

      // Update tooltip content
      tooltipBadge.textContent = step.badge;
      tooltipTitle.textContent = step.title;
      tooltipDesc.textContent = step.desc;

      // Update button text
      if (index === STEPS.length - 1) {
        btnNext.textContent = '完成';
      } else {
        btnNext.textContent = '下一步';
      }

      // Update dots
      renderDots(index);

      // Draw spotlight
      if (animate) {
        animateSpotlight(rect);
      } else {
        drawSpotlight(rect, 1);
      }

      // Show highlight ring
      showHighlightRing(rect);

      // Add highlight class to target
      document.querySelectorAll('.onboarding-highlight').forEach(el => el.classList.remove('onboarding-highlight'));
      targetEl.classList.add('onboarding-highlight');

      // Position and show tooltip
      tooltip.classList.remove('visible');

      // Use requestAnimationFrame for smooth entrance
      requestAnimationFrame(() => {
        positionTooltip(rect, step.position);
        requestAnimationFrame(() => {
          tooltip.classList.add('visible');
        });
      });
    }, 300);
  }

  function animateSpotlight(rect) {
    let start = null;
    const duration = 400;

    function frame(timestamp) {
      if (!start) start = timestamp;
      const elapsed = timestamp - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      drawSpotlight(rect, eased);
      if (progress < 1) {
        requestAnimationFrame(frame);
      }
    }

    requestAnimationFrame(frame);
  }

  // ==================== Dots ====================
  function renderDots(activeIndex) {
    tooltipDots.innerHTML = '';
    STEPS.forEach((_, i) => {
      const dot = document.createElement('span');
      dot.className = 'dot';
      if (i === activeIndex) dot.classList.add('active');
      else if (i < activeIndex) dot.classList.add('completed');
      tooltipDots.appendChild(dot);
    });
  }

  // ==================== Tour Control ====================
  function startTour() {
    welcomeModal.classList.remove('active');
    setTimeout(() => {
      welcomeModal.style.display = 'none';
      overlay.classList.add('active');
      currentStep = 0;
      renderStep(0);
    }, 350);
  }

  function nextStep() {
    if (currentStep < STEPS.length - 1) {
      // Hide current tooltip
      tooltip.classList.remove('visible');
      // Remove current highlight
      document.querySelectorAll('.onboarding-highlight').forEach(el => el.classList.remove('onboarding-highlight'));

      currentStep++;
      renderStep(currentStep);
    } else {
      // Tour complete
      completeTour();
    }
  }

  function dismissAll() {
    // Close everything
    welcomeModal.classList.remove('active');
    setTimeout(() => {
      welcomeModal.style.display = 'none';
    }, 350);

    overlay.classList.remove('active');
    tooltip.classList.remove('visible');
    hideHighlightRing();
    document.querySelectorAll('.onboarding-highlight').forEach(el => el.classList.remove('onboarding-highlight'));
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  function completeTour() {
    // Hide overlay
    overlay.classList.remove('active');
    tooltip.classList.remove('visible');
    hideHighlightRing();
    document.querySelectorAll('.onboarding-highlight').forEach(el => el.classList.remove('onboarding-highlight'));
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Show completion modal
    showCompletion();
  }

  // ==================== Completion ====================
  function showCompletion() {
    // Create completion overlay
    const completionOverlay = document.createElement('div');
    completionOverlay.className = 'completion-overlay';
    completionOverlay.innerHTML = `
      <div class="completion-card">
        <span class="completion-emoji">🎉</span>
        <h2 class="completion-title">准备就绪！</h2>
        <p class="completion-desc">你已经了解了 Present 的核心功能。<br>现在开始创建你的第一个演示文稿吧！</p>
        <button class="completion-btn" id="completion-done">开始创作</button>
      </div>
    `;
    document.body.appendChild(completionOverlay);

    // Trigger confetti
    launchConfetti();

    // Animate in
    requestAnimationFrame(() => {
      completionOverlay.classList.add('active');
    });

    // Done button
    completionOverlay.querySelector('#completion-done').addEventListener('click', () => {
      completionOverlay.classList.remove('active');
      setTimeout(() => completionOverlay.remove(), 400);
    });
  }

  // ==================== Confetti ====================
  function launchConfetti() {
    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FDCB6E', '#6C5CE7', '#A8E6CF', '#FF8A5C', '#EA4335', '#34A853', '#4285F4'];
    const container = document.createElement('div');
    container.className = 'confetti';
    document.body.appendChild(container);

    for (let i = 0; i < 60; i++) {
      const piece = document.createElement('div');
      piece.className = 'confetti-piece';
      piece.style.left = Math.random() * 100 + 'vw';
      piece.style.top = '-20px';
      piece.style.background = colors[Math.floor(Math.random() * colors.length)];
      piece.style.width = (Math.random() * 8 + 6) + 'px';
      piece.style.height = (Math.random() * 8 + 6) + 'px';
      piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
      piece.style.animationDuration = (Math.random() * 2 + 2) + 's';
      piece.style.animationDelay = (Math.random() * 0.8) + 's';
      container.appendChild(piece);
    }

    // Cleanup after animation
    setTimeout(() => container.remove(), 5000);
  }

  // ==================== Start ====================
  document.addEventListener('DOMContentLoaded', init);
})();
