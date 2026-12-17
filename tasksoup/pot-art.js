(() => {
  const potScene = document.getElementById("pot-scene");
  if (!potScene) return;

  potScene.innerHTML = `
    <!-- POV 2D Illustrated Soup Pot SVG -->
    <svg
      class="pot-svg"
      viewBox="0 0 920 740"
      role="img"
      aria-label="A top-front POV pot of simmering soup"
    >
      <defs>
        <linearGradient id="potBodyGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#4e5874" />
          <stop offset="18%" stop-color="#6c789a" />
          <stop offset="48%" stop-color="#5a6584" />
          <stop offset="85%" stop-color="#3f4760" />
          <stop offset="100%" stop-color="#31374d" />
        </linearGradient>

        <linearGradient id="potRimGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#d8e0f0" />
          <stop offset="45%" stop-color="#9aa7c7" />
          <stop offset="100%" stop-color="#6d7999" />
        </linearGradient>

        <linearGradient id="innerWallGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#2c3144" />
          <stop offset="65%" stop-color="#464d68" />
          <stop offset="100%" stop-color="#7c3e26" />
        </linearGradient>

        <radialGradient id="brothGrad" cx="48%" cy="44%" r="58%">
          <stop offset="0%" stop-color="#ff9b42" />
          <stop offset="52%" stop-color="#f26b29" />
          <stop offset="86%" stop-color="#cf481d" />
          <stop offset="100%" stop-color="#a83316" />
        </radialGradient>

        <radialGradient id="burnerGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#ff6a2b" stop-opacity="0.55" />
          <stop offset="55%" stop-color="#ff4518" stop-opacity="0.22" />
          <stop offset="100%" stop-color="#ff4518" stop-opacity="0" />
        </radialGradient>

        <clipPath id="soupClip">
          <ellipse cx="460" cy="316" rx="316" ry="200" />
        </clipPath>
      </defs>

      <!-- Stove shadow & warm burner underglow -->
      <ellipse cx="460" cy="610" rx="345" ry="92" fill="url(#burnerGlow)" />
      <ellipse cx="460" cy="598" rx="300" ry="74" fill="#0d0b14" opacity="0.65" />

      <!-- Stove grate hints -->
      <g stroke="#2c293d" stroke-width="8" stroke-linecap="round" fill="none">
        <path d="M160 594 L225 570" />
        <path d="M760 594 L695 570" />
        <path d="M235 645 L285 612" />
        <path d="M685 645 L635 612" />
      </g>

      <!-- Left Pot Handle -->
      <g class="pot-handle-left">
        <path
          d="M126 346 C54 346, 44 434, 118 456 L142 426 C95 415, 98 378, 134 378 Z"
          fill="#8895b8"
          stroke="#171322"
          stroke-width="7"
          stroke-linejoin="round"
        />
        <path
          d="M116 364 C80 366, 75 410, 114 426"
          fill="none"
          stroke="#c5d0ea"
          stroke-width="5"
          stroke-linecap="round"
        />
      </g>

      <!-- Right Pot Handle -->
      <g class="pot-handle-right">
        <path
          d="M794 346 C866 346, 876 434, 802 456 L778 426 C825 415, 822 378, 786 378 Z"
          fill="#707c9e"
          stroke="#171322"
          stroke-width="7"
          stroke-linejoin="round"
        />
        <path
          d="M804 364 C840 366, 845 410, 806 426"
          fill="none"
          stroke="#a5b2d4"
          stroke-width="5"
          stroke-linecap="round"
        />
      </g>

      <!-- Pot Outer Body -->
      <path
        d="M114 295
           L138 518
           C150 618, 290 658, 460 658
           C630 658, 770 618, 782 518
           L806 295 Z"
        fill="url(#potBodyGrad)"
        stroke="#171322"
        stroke-width="8"
        stroke-linejoin="round"
      />

      <!-- Cel-shaded highlight & shadow bands on pot body -->
      <path
        d="M164 468 C176 534, 224 574, 256 592 L248 454 C210 436, 178 410, 158 378 Z"
        fill="#8c99bc"
        opacity="0.38"
      />
      <path
        d="M666 598 C726 572, 760 534, 768 486 L784 358 C762 396, 720 432, 666 456 Z"
        fill="#222738"
        opacity="0.35"
      />
      <path
        d="M134 480 C205 552, 326 584, 460 584 C594 584, 715 552, 786 480"
        fill="none"
        stroke="#171322"
        stroke-width="5"
        stroke-linecap="round"
        opacity="0.32"
      />
      <path
        d="M135 473 C206 545, 326 577, 460 577 C594 577, 714 545, 785 473"
        fill="none"
        stroke="#aebad8"
        stroke-width="4"
        stroke-linecap="round"
        opacity="0.45"
      />

      <!-- Outer Pot Rim -->
      <ellipse
        cx="460"
        cy="296"
        rx="352"
        ry="226"
        fill="url(#potRimGrad)"
        stroke="#171322"
        stroke-width="8"
      />

      <!-- Rim Highlight Arc -->
      <path
        d="M145 245 C205 136, 330 84, 460 84 C580 84, 690 128, 756 222"
        fill="none"
        stroke="#f3f7ff"
        stroke-width="6"
        stroke-linecap="round"
        opacity="0.7"
      />

      <!-- Inner Pot Wall -->
      <ellipse
        cx="460"
        cy="300"
        rx="324"
        ry="205"
        fill="url(#innerWallGrad)"
        stroke="#171322"
        stroke-width="6"
      />

      <!-- Soup Surface -->
      <g clip-path="url(#soupClip)">
        <ellipse cx="460" cy="316" rx="318" ry="202" fill="url(#brothGrad)" />

        <!-- Outward-moving, shrinking elliptical broth ripples -->
        <g class="broth-ripples" fill="none" stroke="#ffd88a" stroke-linecap="round">
          <ellipse class="broth-ripple r1" cx="460" cy="316" rx="304" ry="190" vector-effect="non-scaling-stroke" />
          <ellipse class="broth-ripple r2" cx="460" cy="316" rx="304" ry="190" vector-effect="non-scaling-stroke" />
          <ellipse class="broth-ripple r3" cx="460" cy="316" rx="304" ry="190" vector-effect="non-scaling-stroke" />
        </g>

        <!-- Playful 2D Soup Bits (hidden for now, preserved for later) -->
        <g class="soup-garnishes" hidden>
          <!-- Carrots -->
          <g class="soup-bit" data-orbit-r="0.62" data-orbit-angle="2.45" data-orbit-speed="0.068" data-tilt="-18">
            <ellipse cx="0" cy="0" rx="16" ry="12" fill="#ff7034" stroke="#171322" stroke-width="3.5" />
            <circle cx="-3" cy="-2" r="4" fill="#ffa46b" />
          </g>
          <g class="soup-bit" data-orbit-r="0.58" data-orbit-angle="5.82" data-orbit-speed="0.068" data-tilt="22">
            <ellipse cx="0" cy="0" rx="15" ry="11" fill="#ff7034" stroke="#171322" stroke-width="3.5" />
            <circle cx="-2" cy="-2" r="3.5" fill="#ffa46b" />
          </g>
          <g class="soup-bit" data-orbit-r="0.72" data-orbit-angle="1.38" data-orbit-speed="0.064" data-tilt="10">
            <ellipse cx="0" cy="0" rx="14" ry="10" fill="#ff7034" stroke="#171322" stroke-width="3.5" />
            <circle cx="-2" cy="-1" r="3" fill="#ffa46b" />
          </g>

          <!-- Potato chunks -->
          <g class="soup-bit" data-orbit-r="0.56" data-orbit-angle="4.05" data-orbit-speed="0.072" data-tilt="-6">
            <path
              d="M-16 -10 C0 -20, 20 -12, 16 4 C12 18, -18 18, -24 4 Z"
              fill="#ffe49e"
              stroke="#171322"
              stroke-width="3.5"
            />
          </g>
          <g class="soup-bit" data-orbit-r="0.66" data-orbit-angle="0.68" data-orbit-speed="0.066" data-tilt="8">
            <path
              d="M-16 -8 C2 -18, 22 -8, 18 8 C12 22, -16 18, -20 4 Z"
              fill="#ffe49e"
              stroke="#171322"
              stroke-width="3.5"
            />
          </g>

          <!-- Herb leaves -->
          <g class="soup-bit" data-orbit-r="0.68" data-orbit-angle="4.55" data-orbit-speed="0.065" data-tilt="-24">
            <ellipse cx="0" cy="0" rx="12" ry="6" fill="#5ec968" stroke="#171322" stroke-width="3" />
          </g>
          <g class="soup-bit" data-orbit-r="0.76" data-orbit-angle="3.32" data-orbit-speed="0.062" data-tilt="32">
            <ellipse cx="0" cy="0" rx="11" ry="5.5" fill="#5ec968" stroke="#171322" stroke-width="3" />
          </g>
          <g class="soup-bit" data-orbit-r="0.74" data-orbit-angle="0.18" data-orbit-speed="0.062" data-tilt="-36">
            <ellipse cx="0" cy="0" rx="11" ry="5.5" fill="#5ec968" stroke="#171322" stroke-width="3" />
          </g>
        </g>

        <!-- Ambient tiny simmer bubbles (hidden for now, preserved for later) -->
        <g class="ambient-simmer" fill="#ffd9a6" stroke="#171322" stroke-width="2.5" hidden>
          <g class="soup-bit" data-orbit-r="0.54" data-orbit-angle="3.68" data-orbit-speed="0.072">
            <circle class="simmer-dot d1" cx="0" cy="0" r="6" />
          </g>
          <g class="soup-bit" data-orbit-r="0.52" data-orbit-angle="5.22" data-orbit-speed="0.072">
            <circle class="simmer-dot d2" cx="0" cy="0" r="5" />
          </g>
          <g class="soup-bit" data-orbit-r="0.64" data-orbit-angle="0.48" data-orbit-speed="0.068">
            <circle class="simmer-dot d3" cx="0" cy="0" r="7" />
          </g>
          <g class="soup-bit" data-orbit-r="0.72" data-orbit-angle="2.56" data-orbit-speed="0.064">
            <circle class="simmer-dot d4" cx="0" cy="0" r="5.5" />
          </g>
          <g class="soup-bit" data-orbit-r="0.76" data-orbit-angle="1.62" data-orbit-speed="0.062">
            <circle class="simmer-dot d5" cx="0" cy="0" r="6" />
          </g>
        </g>

        <!-- Straight-rising popping bubbles emerging from opaque broth -->
        <g id="rising-bubbles" class="rising-bubbles" aria-hidden="true"></g>

        <!-- Glossy broth edge highlight -->
        <path
          d="M178 340 C168 414, 282 486, 460 486 C638 486, 752 414, 742 340"
          fill="none"
          stroke="#ffbc6e"
          stroke-width="6"
          stroke-linecap="round"
          opacity="0.32"
        />
      </g>

      <!-- Clean inner rim border over soup edge -->
      <ellipse
        cx="460"
        cy="316"
        rx="316"
        ry="200"
        fill="none"
        stroke="#171322"
        stroke-width="6"
      />

      <!-- Wooden Ladle Handle resting on top-right rim -->
      <g id="ladle-trigger" class="ladle-group" role="button" tabindex="0" aria-label="Stir the soup with the ladle">
        <path
          d="M668 188 L792 66 C806 52, 828 74, 814 88 L690 210 Z"
          fill="#d99352"
          stroke="#171322"
          stroke-width="6.5"
          stroke-linejoin="round"
        />
        <path
          d="M684 182 L794 74"
          fill="none"
          stroke="#f5c084"
          stroke-width="4"
          stroke-linecap="round"
        />
      </g>

      <!-- Rising 2D Steam Wisps -->
      <g class="steam-layer" fill="none" stroke="#fff6ea" stroke-linecap="round">
        <path class="steam s1" d="M300 175 C284 142, 322 118, 302 82" stroke-width="7" />
        <path class="steam s2" d="M462 152 C482 118, 444 90, 466 54" stroke-width="8" />
        <path class="steam s3" d="M604 176 C586 142, 624 114, 602 78" stroke-width="7" />
      </g>
    </svg>

    <!-- Interactive Task Bubbles Overlay aligned to the soup ellipse -->
    <div id="soup-surface" class="soup-surface" aria-live="polite">
      <div id="fx-layer" class="fx-layer" aria-hidden="true"></div>
      <div id="bubble-layer" class="bubble-layer"></div>
    </div>

    <!-- Empty state hint when no tasks are floating -->
    <div id="empty-pot-msg" class="empty-pot-msg" hidden>
      <p id="empty-pot-title">Soup's clear! Brain is suspiciously quiet.</p>
      <span id="empty-pot-subtitle">Tap <strong>+</strong> to toss another thought in.</span>
    </div>

    <!-- Big "+" Task Button -->
    <button
      id="add-task-btn"
      class="big-plus-btn"
      type="button"
      aria-label="Add a new task to the soup"
    >
      <span class="plus-shine" aria-hidden="true"></span>
      <svg class="plus-svg" viewBox="0 0 64 64" width="46" height="46" aria-hidden="true">
        <path
          d="M32 10 V54 M10 32 H54"
          fill="none"
          stroke="#171322"
          stroke-width="17"
          stroke-linecap="round"
        />
        <path
          d="M32 10 V54 M10 32 H54"
          fill="none"
          stroke="#fffdf8"
          stroke-width="9"
          stroke-linecap="round"
        />
      </svg>
      <span class="plus-label">New Task</span>
    </button>
  `;
})();
