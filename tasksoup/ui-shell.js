(() => {
  const hudMount = document.getElementById("app-hud");
  const modalsMount = document.getElementById("app-modals");

  if (hudMount) {
    hudMount.innerHTML = `
      <div class="brand-badge">
        <span class="brand-dot" aria-hidden="true"></span>
        <div>
          <h1>Brain Soup</h1>
          <p class="subtitle">my ADHD, simmering</p>
        </div>
      </div>

      <div class="hud-actions">
        <button
          id="stir-btn"
          class="pill-btn"
          type="button"
          title="Stir all tasks around the pot"
        >
          <span class="pill-icon" aria-hidden="true">🥄</span>
          <span>Stir</span>
        </button>

        <button
          id="shoved-log-btn"
          class="pill-btn"
          type="button"
          title="View tasks shoved aside for 12 hours"
        >
          <span class="pill-icon" aria-hidden="true">🫧</span>
          <span>Shoved: <strong id="shoved-count">0</strong></span>
        </button>

        <button
          id="done-log-btn"
          class="pill-btn"
          type="button"
          title="View completed tasks"
        >
          <span class="pill-icon" aria-hidden="true">✨</span>
          <span>Popped: <strong id="done-count">0</strong></span>
        </button>

        <button
          id="sound-btn"
          class="pill-btn icon-only"
          type="button"
          aria-pressed="true"
          title="Toggle sound effects"
        >
          <span id="sound-icon" aria-hidden="true">🔊</span>
        </button>
      </div>
    `;
  }

  if (modalsMount) {
    modalsMount.innerHTML = `
      <!-- Add Task Modal -->
      <div id="add-modal" class="modal-backdrop" hidden>
        <div
          class="modal-card"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-modal-title"
        >
          <div class="modal-header">
            <h2 id="add-modal-title">Drop a Task in the Soup</h2>
            <button id="close-add-modal" class="close-x" type="button" aria-label="Close">×</button>
          </div>
          <form id="add-task-form" class="add-form">
            <label class="sr-only" for="task-input">Task description</label>
            <input
              id="task-input"
              type="text"
              maxlength="64"
              placeholder="e.g., reply to dentist, buy cat food..."
              autocomplete="off"
              required
            />
            <div class="color-picker-row" role="group" aria-label="Bubble flavor">
              <button type="button" class="flavor-chip is-selected" data-flavor="cream" title="Creamy Broth">
                <span>Cream</span>
              </button>
              <button type="button" class="flavor-chip" data-flavor="mint" title="Herb Mint">
                <span>Herb</span>
              </button>
              <button type="button" class="flavor-chip" data-flavor="berry" title="Spiced Berry">
                <span>Berry</span>
              </button>
              <button type="button" class="flavor-chip" data-flavor="butter" title="Golden Butter">
                <span>Butter</span>
              </button>
            </div>
            <div class="modal-actions">
              <button id="cancel-add-btn" class="btn-secondary" type="button">Nevermind</button>
              <button class="btn-primary" type="submit">Plop Into Soup</button>
            </div>
          </form>
        </div>
      </div>

      <!-- Shoved Tasks Drawer (12h dismissal) -->
      <div id="shoved-modal" class="modal-backdrop" hidden>
        <div
          class="modal-card shoved-card"
          role="dialog"
          aria-modal="true"
          aria-labelledby="shoved-modal-title"
        >
          <div class="modal-header">
            <h2 id="shoved-modal-title">Shoved Under (12h) 🫧</h2>
            <button id="close-shoved-modal" class="close-x" type="button" aria-label="Close">×</button>
          </div>
          <p class="modal-note">
            Shoved bubbles stay tucked beneath the broth for 12 hours before floating back up.
          </p>
          <ul id="shoved-list" class="done-list"></ul>
          <p id="shoved-empty" class="done-empty">Nothing shoved under right now.</p>
          <div class="modal-actions done-footer">
            <button id="surface-all-btn" class="btn-secondary" type="button">
              Surface All Now
            </button>
          </div>
        </div>
      </div>

      <!-- Popped / Done Tasks Drawer -->
      <div id="done-modal" class="modal-backdrop" hidden>
        <div
          class="modal-card done-card"
          role="dialog"
          aria-modal="true"
          aria-labelledby="done-modal-title"
        >
          <div class="modal-header">
            <h2 id="done-modal-title">Popped Tasks ✨</h2>
            <button id="close-done-modal" class="close-x" type="button" aria-label="Close">×</button>
          </div>
          <ul id="done-list" class="done-list"></ul>
          <p id="done-empty" class="done-empty">Nothing popped yet — knock out a bubble!</p>
          <div class="modal-actions done-footer">
            <button id="reset-defaults-btn" class="btn-secondary" type="button">
              Refill Starter Soup
            </button>
            <button id="clear-done-btn" class="btn-secondary" type="button">
              Clear History
            </button>
          </div>
        </div>
      </div>
    `;
  }
})();
