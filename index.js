export default function createPatchView(patchConnection) {
    const SLIDER_PARAMS = [
        'thickness_mm',
        'edge_dist_1_m',
        'edge_dist_2_m',
        'sliding_velocity',
        'normal_force',
        'stretch_strain',
        'vol_attack',
        'vol_decay',
        'vol_sustain',
        'vol_release',
        'mod_attack',
        'mod_decay',
        'mod_sustain',
        'mod_release',
        'mod_depth',
        'pull_attack_ratio',
        'short_reattack_rel'
    ];

    const PARAM_META = {
        sliding_velocity:   { label: 'VELOCITY',   unit: ' m/s', dec: 3, min: 0.0,   max: 1.5,  def: 0.0 },
        normal_force:       { label: 'FORCE',      unit: ' N',   dec: 2, min: 0.2,   max: 10.0, def: 2.8 },
        stretch_strain:     { label: 'STRAIN',     unit: ' ε',   dec: 2, min: 0.0,   max: 4.0,  def: 0.45 },
        thickness_mm:       { label: 'GAUGE',      unit: ' mm',  dec: 2, min: 0.08,  max: 3.0,  def: 0.32 },
        edge_dist_1_m:      { label: 'EDGE 1',     unit: ' m',   dec: 3, min: 0.02,  max: 0.60, def: 0.11 },
        edge_dist_2_m:      { label: 'EDGE 2',     unit: ' m',   dec: 3, min: 0.02,  max: 0.60, def: 0.175 },
        vol_release:        { label: 'RELEASE',    unit: ' s',   dec: 3, min: 0.005, max: 5.0,  def: 0.18 },
        vol_attack:         { label: 'VOL ATK',    unit: ' s',   dec: 3, min: 0.001, max: 4.0,  def: 0.015 },
        vol_decay:          { label: 'VOL DEC',    unit: ' s',   dec: 3, min: 0.005, max: 4.0,  def: 0.25 },
        vol_sustain:        { label: 'VOL SUS',    unit: '',     dec: 2, min: 0.0,   max: 1.0,  def: 0.85 },
        mod_attack:         { label: 'MOD ATK',    unit: ' s',   dec: 3, min: 0.001, max: 4.0,  def: 0.08 },
        mod_decay:          { label: 'MOD DEC',    unit: ' s',   dec: 3, min: 0.005, max: 4.0,  def: 0.40 },
        mod_sustain:        { label: 'MOD SUS',    unit: '',     dec: 2, min: 0.0,   max: 1.0,  def: 0.30 },
        mod_release:        { label: 'MOD REL',    unit: ' s',   dec: 3, min: 0.005, max: 5.0,  def: 0.25 },
        mod_depth:          { label: 'MOD DEPTH',  unit: '',     dec: 2, min: -1.0,  max: 1.0,  def: 0.0 },
        pull_attack_ratio:  { label: 'PULL RATIO', unit: 'x',    dec: 2, min: 0.05,  max: 2.0,  def: 0.45 },
        short_reattack_rel: { label: 'RE-ATK REL', unit: 'x',    dec: 2, min: 0.05,  max: 0.75, def: 0.25 }
    };

    const PRESETS = {
        demo: {
            thickness_mm: 0.32, edge_dist_1_m: 0.115, edge_dist_2_m: 0.180,
            sliding_velocity: 0.0, normal_force: 4.8, stretch_strain: 0.15,
            gesture: 'acceleratingChirpStretch'
        },
        balloon: {
            thickness_mm: 0.16, edge_dist_1_m: 0.085, edge_dist_2_m: 0.130,
            sliding_velocity: 0.38, normal_force: 2.3, stretch_strain: 1.75
        },
        glove: {
            thickness_mm: 0.11, edge_dist_1_m: 0.048, edge_dist_2_m: 0.076,
            sliding_velocity: 0.0, normal_force: 3.1, stretch_strain: 2.35,
            gesture: 'gloveSnapRub'
        },
        thick: {
            thickness_mm: 1.65, edge_dist_1_m: 0.240, edge_dist_2_m: 0.360,
            sliding_velocity: 0.26, normal_force: 3.6, stretch_strain: 0.20
        },
        notchSweep: {
            thickness_mm: 0.34, edge_dist_1_m: 0.165, edge_dist_2_m: 0.275,
            sliding_velocity: 0.34, normal_force: 2.8, stretch_strain: 0.0,
            gesture: 'pureNotchSweep'
        }
    };

    const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    function midiToNoteName(n) {
        const octave = Math.floor(n / 12) - 1;
        return `${NOTE_NAMES[n % 12]}${octave}`;
    }

    const root = document.createElement('div');
    root.style.cssText = `
        --bg: #ff00ff;
        --fg: #ffff00;
        width: 100%;
        height: 100%;
        overflow: hidden;
        background: var(--bg);
        color: var(--fg);
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        padding: 28px 34px;
        box-sizing: border-box;
        user-select: none;
    `;

    root.innerHTML = `
      <style>
        .ls-shell {
          display: flex;
          flex-direction: column;
          height: 100%;
          justify-content: space-between;
          gap: 18px;
        }
        .ls-topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
        }
        .ls-logo {
          display: block;
          height: 54px;
          width: auto;
          flex-shrink: 0;
        }
        .ls-toolbar {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }
        .ls-chip {
          background: transparent;
          color: var(--fg);
          border: 2px solid var(--fg);
          padding: 4px 10px;
          font-family: inherit;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          cursor: pointer;
        }
        .ls-chip:hover,
        .ls-chip.active {
          background: var(--fg);
          color: var(--bg);
        }
        .ls-status {
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.05em;
          padding: 4px 8px;
          border: 2px solid var(--fg);
        }

        /* Main Mockup Grid: Left Controls + Right Square Pad */
        .ls-workspace {
          display: grid;
          grid-template-columns: 1fr 1.05fr;
          gap: 44px;
          align-items: center;
          flex: 1;
          min-height: 0;
        }

        .ls-left {
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          height: 100%;
          max-height: 560px;
          padding: 12px 0;
          box-sizing: border-box;
        }

        /* 1. Top 3 Horizontal Sliders (Flat Line + Circular Thumb) */
        .ls-sliders {
          display: flex;
          flex-direction: column;
          gap: 26px;
        }
        .ls-slider-row {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .ls-slider-meta {
          display: flex;
          justify-content: space-between;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.08em;
        }
        .ls-range {
          -webkit-appearance: none;
          appearance: none;
          width: 100%;
          height: 24px;
          background: transparent;
          margin: 0;
          cursor: pointer;
        }
        .ls-range:focus { outline: none; }
        .ls-range::-webkit-slider-runnable-track {
          width: 100%;
          height: 4px;
          background: var(--fg);
        }
        .ls-range::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background: var(--fg);
          border: none;
          margin-top: -10px;
        }
        .ls-range::-moz-range-track {
          width: 100%;
          height: 4px;
          background: var(--fg);
        }
        .ls-range::-moz-range-thumb {
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background: var(--fg);
          border: none;
        }

        /* 2. Middle 3 Rectangular Flat Toggle Switches */
        .ls-switches {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        .ls-switch-row {
          display: flex;
          align-items: center;
          gap: 16px;
        }
        .ls-switch {
          width: 136px;
          height: 30px;
          border: 4px solid var(--fg);
          background: var(--bg);
          padding: 0;
          display: grid;
          grid-template-columns: 1fr 1fr;
          cursor: pointer;
          flex-shrink: 0;
        }
        .ls-switch-half {
          height: 100%;
          background: transparent;
        }
        .ls-switch[data-state="0"] .ls-switch-half:first-child,
        .ls-switch[data-state="1"] .ls-switch-half:last-child {
          background: var(--fg);
        }
        .ls-switch-label {
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }

        /* 3. Bottom 4 Flat Rotary Knobs (Yellow Circle + Magenta Dot) */
        .ls-knobs {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 18px;
          align-items: start;
        }
        .ls-knob-unit {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          cursor: ns-resize;
        }
        .ls-knob-dial {
          width: 78px;
          height: 78px;
          border-radius: 50%;
          background: var(--fg);
          position: relative;
          transform: rotate(-135deg);
        }
        .ls-knob-dot {
          width: 11px;
          height: 11px;
          border-radius: 50%;
          background: var(--bg);
          position: absolute;
          top: 9px;
          left: 50%;
          transform: translateX(-50%);
        }
        .ls-knob-title {
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-align: center;
        }
        .ls-knob-val {
          font-size: 10px;
          font-weight: 700;
          opacity: 0.9;
        }

        /* Right Side: Large Yellow-Bordered Square Area */
        .ls-right {
          width: 100%;
          height: 100%;
          max-height: 560px;
          display: flex;
          flex-direction: column;
        }
        .ls-stage-box {
          width: 100%;
          height: 100%;
          border: 4px solid var(--fg);
          background: var(--bg);
          position: relative;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
        }
        #padCanvas {
          width: 100%;
          height: 100%;
          display: block;
          cursor: crosshair;
          touch-action: none;
        }
        #scopeCanvas {
          width: 100%;
          height: 100%;
          display: none;
        }

        /* Optional Flat Drawer for Envelopes / Extended Parameters */
        .ls-adv-panel {
          display: none;
          width: 100%;
          height: 100%;
          padding: 16px;
          box-sizing: border-box;
          overflow-y: auto;
          flex-direction: column;
          gap: 14px;
        }
        .ls-adv-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }
        .ls-adv-item {
          border: 2px solid var(--fg);
          padding: 8px 10px;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .ls-adv-head {
          display: flex;
          justify-content: space-between;
          font-size: 10px;
          font-weight: 700;
        }
        .ls-select {
          background: var(--bg);
          color: var(--fg);
          border: 2px solid var(--fg);
          font-family: inherit;
          font-size: 11px;
          font-weight: 700;
          padding: 3px 6px;
        }
      </style>

      <div class="ls-shell">
        <!-- Top Header with Custom LatexSYNTH Logo -->
        <div class="ls-topbar">
          <svg class="ls-logo" viewBox="0 0 640 130" xmlns="http://www.w3.org/2000/svg" aria-label="LatexSYNTH">
            <!-- Italic Script 'L' -->
            <path fill="#ffff00" d="M24 38 C24 22 42 12 64 10 L46 84 C64 86 78 96 96 94 L88 116 C66 116 48 98 22 96 L42 26 C34 28 32 36 36 44 C28 46 24 43 24 38 Z"/>
            <!-- Latex Mask & Gag Ball replacing 'A' -->
            <g transform="translate(68, 8)">
              <!-- Hood Outer Contour -->
              <path fill="#ffff00" d="M42 2 C72 2 86 22 86 52 C86 84 68 104 42 104 C16 104 -2 84 -2 52 C-2 22 12 2 42 2 Z"/>
              <!-- Left Eye Hole -->
              <ellipse cx="24" cy="40" rx="13" ry="11" fill="#ff00ff"/>
              <!-- Right Eye Hole -->
              <ellipse cx="60" cy="40" rx="13" ry="11" fill="#ff00ff"/>
              <!-- Mouth Cutout -->
              <ellipse cx="42" cy="76" rx="17" ry="13" fill="#ff00ff"/>
              <!-- Gag Straps -->
              <path d="M8 80 Q20 73 27 75" stroke="#ff00ff" stroke-width="2.5" fill="none"/>
              <path d="M12 85 Q22 79 27 78" stroke="#ff00ff" stroke-width="2.5" fill="none"/>
              <path d="M76 80 Q64 73 57 75" stroke="#ff00ff" stroke-width="2.5" fill="none"/>
              <path d="M72 85 Q62 79 57 78" stroke="#ff00ff" stroke-width="2.5" fill="none"/>
              <!-- Gag Ring & Center Ball -->
              <circle cx="42" cy="76" r="10.5" fill="none" stroke="#ffff00" stroke-width="2.5"/>
              <circle cx="42" cy="76" r="7.5" fill="#ffff00"/>
            </g>
            <!-- Italic 'tex' -->
            <text x="160" y="96" fill="#ffff00" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-weight="700" font-size="94" letter-spacing="-3">tex</text>
            <!-- Rounded Geometric 'SYNTH' -->
            <text x="292" y="96" fill="#ffff00" font-family="'Arial Rounded MT Bold', 'Helvetica Rounded', Arial, sans-serif" font-weight="700" font-size="92" letter-spacing="3">SYNTH</text>
          </svg>

          <div class="ls-toolbar">
            <button class="ls-chip" id="btnDemo">DEMO</button>
            <button class="ls-chip" id="btnLoop">LOOP</button>
            <button class="ls-chip" data-preset="balloon">BALLOON</button>
            <button class="ls-chip" data-preset="glove">GLOVE</button>
            <button class="ls-chip" data-preset="thick">THICK</button>
            <button class="ls-chip active" data-view="pad">PAD</button>
            <button class="ls-chip" data-view="scope">SCOPE</button>
            <button class="ls-chip" data-view="adv">ENV/MOD</button>
            <span class="ls-status" id="midiStatus">MIDI: IDLE</span>
          </div>
        </div>

        <!-- Main Mockup Layout -->
        <div class="ls-workspace">
          <!-- Left Column: 3 Sliders + 3 Switches + 4 Knobs -->
          <div class="ls-left">
            <!-- 3 Horizontal Sliders -->
            <div class="ls-sliders">
              <div class="ls-slider-row">
                <div class="ls-slider-meta">
                  <span>SLIDING VELOCITY</span>
                  <span id="val_sliding_velocity">0.000 m/s</span>
                </div>
                <input class="ls-range" type="range" id="sliding_velocity" min="0" max="1.5" step="0.001" value="0.0" />
              </div>

              <div class="ls-slider-row">
                <div class="ls-slider-meta">
                  <span>NORMAL FORCE</span>
                  <span id="val_normal_force">2.80 N</span>
                </div>
                <input class="ls-range" type="range" id="normal_force" min="0.2" max="10.0" step="0.01" value="2.8" />
              </div>

              <div class="ls-slider-row">
                <div class="ls-slider-meta">
                  <span>STRETCH STRAIN</span>
                  <span id="val_stretch_strain">0.45 ε</span>
                </div>
                <input class="ls-range" type="range" id="stretch_strain" min="0.0" max="4.0" step="0.01" value="0.45" />
              </div>
            </div>

            <!-- 3 Rectangular Flat Switches -->
            <div class="ls-switches">
              <div class="ls-switch-row">
                <button class="ls-switch" id="swPlayMode" data-state="0" aria-label="Play Mode">
                  <span class="ls-switch-half"></span>
                  <span class="ls-switch-half"></span>
                </button>
                <span class="ls-switch-label" id="lblPlayMode">MODE: CONTINUOUS</span>
              </div>

              <div class="ls-switch-row">
                <button class="ls-switch" id="swStillMode" data-state="1" aria-label="Stillness Mode">
                  <span class="ls-switch-half"></span>
                  <span class="ls-switch-half"></span>
                </button>
                <span class="ls-switch-label" id="lblStillMode">STILL: STOP</span>
              </div>

              <div class="ls-switch-row">
                <button class="ls-switch" id="swPullAtk" data-state="0" aria-label="Pull Attack">
                  <span class="ls-switch-half"></span>
                  <span class="ls-switch-half"></span>
                </button>
                <span class="ls-switch-label" id="lblPullAtk">PULL ENV: ON</span>
              </div>
            </div>

            <!-- 4 Rotary Knobs -->
            <div class="ls-knobs">
              <div class="ls-knob-unit" data-knob="thickness_mm">
                <div class="ls-knob-dial" id="knob_thickness_mm"><div class="ls-knob-dot"></div></div>
                <div class="ls-knob-title">GAUGE</div>
                <div class="ls-knob-val" id="val_thickness_mm">0.32 mm</div>
              </div>

              <div class="ls-knob-unit" data-knob="edge_dist_1_m">
                <div class="ls-knob-dial" id="knob_edge_dist_1_m"><div class="ls-knob-dot"></div></div>
                <div class="ls-knob-title">EDGE 1</div>
                <div class="ls-knob-val" id="val_edge_dist_1_m">0.110 m</div>
              </div>

              <div class="ls-knob-unit" data-knob="edge_dist_2_m">
                <div class="ls-knob-dial" id="knob_edge_dist_2_m"><div class="ls-knob-dot"></div></div>
                <div class="ls-knob-title">EDGE 2</div>
                <div class="ls-knob-val" id="val_edge_dist_2_m">0.175 m</div>
              </div>

              <div class="ls-knob-unit" data-knob="vol_release">
                <div class="ls-knob-dial" id="knob_vol_release"><div class="ls-knob-dot"></div></div>
                <div class="ls-knob-title">RELEASE</div>
                <div class="ls-knob-val" id="val_vol_release">0.180 s</div>
              </div>
            </div>
          </div>

          <!-- Right Column: Large Yellow-Outlined Square Stage -->
          <div class="ls-right">
            <div class="ls-stage-box">
              <canvas id="padCanvas" width="540" height="540"></canvas>
              <canvas id="scopeCanvas" width="540" height="540"></canvas>

              <!-- Extended Envelopes & Modulation Drawer -->
              <div class="ls-adv-panel" id="advPanel">
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:2px solid #ffff00; padding-bottom:6px;">
                  <strong style="font-size:12px;">ENVELOPES &amp; MODULATION</strong>
                  <select id="mod_dest" class="ls-select">
                    <option value="0">MOD DEST: OFF</option>
                    <option value="1">SLIDING VELOCITY</option>
                    <option value="2">NORMAL FORCE</option>
                    <option value="3">STRETCH STRAIN</option>
                    <option value="4">GAUGE (MM)</option>
                    <option value="5">EDGE DIST 1</option>
                    <option value="6">EDGE DIST 2</option>
                  </select>
                </div>

                <div class="ls-adv-grid">
                  <div class="ls-adv-item">
                    <div class="ls-adv-head"><span>VOL ATTACK</span><span id="val_vol_attack">0.015 s</span></div>
                    <input class="ls-range" type="range" id="vol_attack" min="0.001" max="4.0" step="0.001" value="0.015" />
                  </div>
                  <div class="ls-adv-item">
                    <div class="ls-adv-head"><span>VOL DECAY</span><span id="val_vol_decay">0.250 s</span></div>
                    <input class="ls-range" type="range" id="vol_decay" min="0.005" max="4.0" step="0.005" value="0.25" />
                  </div>
                  <div class="ls-adv-item">
                    <div class="ls-adv-head"><span>VOL SUSTAIN</span><span id="val_vol_sustain">0.85</span></div>
                    <input class="ls-range" type="range" id="vol_sustain" min="0.0" max="1.0" step="0.01" value="0.85" />
                  </div>
                  <div class="ls-adv-item">
                    <div class="ls-adv-head"><span>MOD DEPTH</span><span id="val_mod_depth">0.00</span></div>
                    <input class="ls-range" type="range" id="mod_depth" min="-1.0" max="1.0" step="0.01" value="0.0" />
                  </div>
                  <div class="ls-adv-item">
                    <div class="ls-adv-head"><span>MOD ATTACK</span><span id="val_mod_attack">0.080 s</span></div>
                    <input class="ls-range" type="range" id="mod_attack" min="0.001" max="4.0" step="0.001" value="0.08" />
                  </div>
                  <div class="ls-adv-item">
                    <div class="ls-adv-head"><span>MOD DECAY</span><span id="val_mod_decay">0.400 s</span></div>
                    <input class="ls-range" type="range" id="mod_decay" min="0.005" max="4.0" step="0.005" value="0.40" />
                  </div>
                  <div class="ls-adv-item">
                    <div class="ls-adv-head"><span>MOD SUSTAIN</span><span id="val_mod_sustain">0.30</span></div>
                    <input class="ls-range" type="range" id="mod_sustain" min="0.0" max="1.0" step="0.01" value="0.30" />
                  </div>
                  <div class="ls-adv-item">
                    <div class="ls-adv-head"><span>MOD RELEASE</span><span id="val_mod_release">0.250 s</span></div>
                    <input class="ls-range" type="range" id="mod_release" min="0.005" max="5.0" step="0.005" value="0.25" />
                  </div>
                  <div class="ls-adv-item">
                    <div class="ls-adv-head"><span>PULL RATIO</span><span id="val_pull_attack_ratio">0.45x</span></div>
                    <input class="ls-range" type="range" id="pull_attack_ratio" min="0.05" max="2.0" step="0.01" value="0.45" />
                  </div>
                  <div class="ls-adv-item">
                    <div class="ls-adv-head"><span>RE-ATK REL</span><span id="val_short_reattack_rel">0.25x</span></div>
                    <input class="ls-range" type="range" id="short_reattack_rel" min="0.05" max="0.75" step="0.01" value="0.25" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    // State
    const paramValues = {};
    SLIDER_PARAMS.forEach(k => { paramValues[k] = PARAM_META[k].def; });

    let currentPlayMode = 0;
    let currentStillMode = 1;
    let pullAttackEnabled = true;
    let loopGesture = false;
    let gestureTimer = null;
    let gestureAnimId = null;

    const scopeData = {
        stage1: new Float32Array(256),
        stage2: new Float32Array(256),
        stage3: new Float32Array(256),
        stage4: new Float32Array(256)
    };

    const pointerState = {
        active: false, x: 0.5, y: 0.5, lastX: 0.5, lastY: 0.5,
        lastMoveTime: 0, ripple: 0
    };

    function updateControlDisplay(name, val) {
        paramValues[name] = val;
        const meta = PARAM_META[name];
        const valEl = root.querySelector('#val_' + name);
        if (valEl && meta) {
            valEl.textContent = val.toFixed(meta.dec) + meta.unit;
        }
        const sliderEl = root.querySelector('#' + name);
        if (sliderEl) {
            sliderEl.value = val;
        }
        const knobEl = root.querySelector('#knob_' + name);
        if (knobEl && meta) {
            const norm = (val - meta.min) / (meta.max - meta.min);
            const deg = -135 + norm * 270;
            knobEl.style.transform = `rotate(${deg}deg)`;
        }
    }

    function setParamValue(name, value) {
        const meta = PARAM_META[name];
        if (!meta) return;
        const clamped = Math.max(meta.min, Math.min(meta.max, value));
        updateControlDisplay(name, clamped);
        patchConnection.sendEventOrValue(name, clamped);
    }

    // Bind Sliders & Parameter Listeners
    SLIDER_PARAMS.forEach(name => {
        updateControlDisplay(name, PARAM_META[name].def);
        const sliderEl = root.querySelector('#' + name);
        if (sliderEl) {
            sliderEl.addEventListener('input', () => {
                if (name === 'sliding_velocity' || name === 'normal_force' || name === 'stretch_strain') {
                    stopGesture();
                }
                setParamValue(name, parseFloat(sliderEl.value));
            });
        }
        patchConnection.addParameterListener(name, (v) => updateControlDisplay(name, v));
        patchConnection.requestParameterValue(name);
    });

    // Bind 4 Flat Rotary Knobs (Vertical Drag + Double Click Reset)
    root.querySelectorAll('.ls-knob-unit').forEach(unit => {
        const paramName = unit.dataset.knob;
        let dragging = false;
        let startY = 0;
        let startVal = 0;

        unit.addEventListener('pointerdown', (e) => {
            dragging = true;
            startY = e.clientY;
            startVal = paramValues[paramName];
            unit.setPointerCapture(e.pointerId);
        });

        unit.addEventListener('pointermove', (e) => {
            if (!dragging) return;
            const meta = PARAM_META[paramName];
            const deltaNorm = (startY - e.clientY) / 140;
            const nextVal = startVal + deltaNorm * (meta.max - meta.min);
            setParamValue(paramName, nextVal);
        });

        const endDrag = () => { dragging = false; };
        unit.addEventListener('pointerup', endDrag);
        unit.addEventListener('pointercancel', endDrag);
        unit.addEventListener('dblclick', () => {
            setParamValue(paramName, PARAM_META[paramName].def);
        });
    });

    // Bind 3 Rectangular Flat Switches
    const swPlayMode = root.querySelector('#swPlayMode');
    const lblPlayMode = root.querySelector('#lblPlayMode');
    function updatePlayModeUI(v) {
        currentPlayMode = Math.round(v);
        swPlayMode.dataset.state = String(currentPlayMode);
        lblPlayMode.textContent = currentPlayMode === 0 ? 'MODE: CONTINUOUS' : 'MODE: TACTILE';
    }
    swPlayMode.addEventListener('click', () => {
        const next = currentPlayMode === 0 ? 1 : 0;
        updatePlayModeUI(next);
        patchConnection.sendEventOrValue('play_mode', next);
    });
    patchConnection.addParameterListener('play_mode', updatePlayModeUI);
    patchConnection.requestParameterValue('play_mode');

    const swStillMode = root.querySelector('#swStillMode');
    const lblStillMode = root.querySelector('#lblStillMode');
    function updateStillModeUI(v) {
        currentStillMode = Math.round(v);
        swStillMode.dataset.state = String(currentStillMode);
        lblStillMode.textContent = currentStillMode === 0 ? 'STILL: HOLD' : 'STILL: STOP';
    }
    swStillMode.addEventListener('click', () => {
        const next = currentStillMode === 0 ? 1 : 0;
        updateStillModeUI(next);
        patchConnection.sendEventOrValue('tactile_still_mode', next);
    });
    patchConnection.addParameterListener('tactile_still_mode', updateStillModeUI);
    patchConnection.requestParameterValue('tactile_still_mode');

    const swPullAtk = root.querySelector('#swPullAtk');
    const lblPullAtk = root.querySelector('#lblPullAtk');
    function updatePullAtkUI(v) {
        pullAttackEnabled = v > 0.5;
        swPullAtk.dataset.state = pullAttackEnabled ? '0' : '1';
        lblPullAtk.textContent = pullAttackEnabled ? 'PULL ENV: ON' : 'PULL ENV: OFF';
    }
    swPullAtk.addEventListener('click', () => {
        const next = pullAttackEnabled ? 0 : 1;
        updatePullAtkUI(next);
        patchConnection.sendEventOrValue('pull_attack_on', next);
    });
    patchConnection.addParameterListener('pull_attack_on', updatePullAtkUI);
    patchConnection.requestParameterValue('pull_attack_on');

    // Mod Destination Select
    const modDestSelect = root.querySelector('#mod_dest');
    modDestSelect.addEventListener('change', () => {
        patchConnection.sendEventOrValue('mod_dest', parseFloat(modDestSelect.value));
    });
    patchConnection.addParameterListener('mod_dest', (v) => {
        modDestSelect.value = String(Math.round(v));
    });
    patchConnection.requestParameterValue('mod_dest');

    // Right Box View Switcher (PAD / SCOPE / ENV)
    const padCanvas = root.querySelector('#padCanvas');
    const scopeCanvas = root.querySelector('#scopeCanvas');
    const advPanel = root.querySelector('#advPanel');

    root.querySelectorAll('[data-view]').forEach(btn => {
        btn.addEventListener('click', () => {
            root.querySelectorAll('[data-view]').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const view = btn.dataset.view;
            padCanvas.style.display = view === 'pad' ? 'block' : 'none';
            scopeCanvas.style.display = view === 'scope' ? 'block' : 'none';
            advPanel.style.display = view === 'adv' ? 'flex' : 'none';
        });
    });

    // Telemetry & Oscilloscopes
    patchConnection.addEndpointListener('scopeStage1', (arr) => { if (arr) scopeData.stage1 = arr; });
    patchConnection.addEndpointListener('scopeStage2', (arr) => { if (arr) scopeData.stage2 = arr; });
    patchConnection.addEndpointListener('scopeStage3', (arr) => { if (arr) scopeData.stage3 = arr; });
    patchConnection.addEndpointListener('scopeStage4', (arr) => { if (arr) scopeData.stage4 = arr; });

    const midiStatus = root.querySelector('#midiStatus');
    let latestTelemetry = [0, 0.988, 36.2, 6.1, 9.7, 60, 0, 350, 1];

    patchConnection.addEndpointListener('telemetry', (t) => {
        if (!t || t.length < 9) return;
        latestTelemetry = t;
        const noteNum = Math.round(t[5]);
        const noteHeld = t[6] > 0.5;
        midiStatus.textContent = noteHeld
            ? `MIDI: ${midiToNoteName(noteNum)} (${t[0].toFixed(0)}Hz)`
            : `MIDI: ${midiToNoteName(noteNum)}`;
        midiStatus.classList.toggle('active', noteHeld);
    });

    // Gestures & Presets
    function stopGesture() {
        if (gestureTimer) { clearTimeout(gestureTimer); gestureTimer = null; }
        if (gestureAnimId) { cancelAnimationFrame(gestureAnimId); gestureAnimId = null; }
    }

    function runGesture(type = 'acceleratingChirpStretch') {
        stopGesture();
        let duration = 4.4;
        let keyframes = [];

        if (type === 'acceleratingChirpStretch') {
            duration = 4.4;
            keyframes = [
                [0.00, 0.140, 4.2, 0.15],
                [1.10, 0.220, 3.8, 0.35],
                [2.20, 0.360, 3.1, 1.45],
                [3.15, 0.580, 2.4, 3.35],
                [3.85, 0.680, 2.1, 3.65],
                [4.25, 0.240, 2.6, 2.60],
                [4.40, 0.000, 2.8, 0.45]
            ];
        } else if (type === 'gloveSnapRub') {
            duration = 3.2;
            keyframes = [
                [0.00, 0.00, 3.2, 2.20],
                [0.12, 0.45, 3.5, 2.45],
                [0.45, 0.00, 2.5, 2.30],
                [0.65, 0.58, 3.2, 2.85],
                [1.15, 0.00, 2.8, 2.50],
                [1.40, 0.40, 3.8, 2.10],
                [2.10, 0.65, 2.4, 3.20],
                [2.80, 0.00, 2.6, 2.40],
                [3.20, 0.00, 2.8, 2.35]
            ];
        } else if (type === 'pureNotchSweep') {
            duration = 4.2;
            keyframes = [
                [0.00, 0.34, 2.8, 0.00],
                [2.40, 0.34, 2.8, 3.80],
                [4.00, 0.34, 2.8, 0.10],
                [4.20, 0.00, 2.8, 0.00]
            ];
        }

        const startTime = performance.now();
        function stepGesture() {
            const elapsed = (performance.now() - startTime) / 1000.0;
            if (elapsed >= duration) {
                const last = keyframes[keyframes.length - 1];
                setParamValue('sliding_velocity', last[1]);
                setParamValue('normal_force', last[2]);
                setParamValue('stretch_strain', last[3]);
                gestureAnimId = null;
                return;
            }
            for (let i = 0; i < keyframes.length - 1; i++) {
                const [t0, v0, f0, e0] = keyframes[i];
                const [t1, v1, f1, e1] = keyframes[i + 1];
                if (elapsed >= t0 && elapsed <= t1) {
                    const alpha = (elapsed - t0) / (t1 - t0);
                    setParamValue('sliding_velocity', v0 + alpha * (v1 - v0));
                    setParamValue('normal_force', f0 + alpha * (f1 - f0));
                    setParamValue('stretch_strain', e0 + alpha * (e1 - e0));
                    break;
                }
            }
            pointerState.ripple = Math.min(1.0, paramValues.sliding_velocity * 1.4);
            gestureAnimId = requestAnimationFrame(stepGesture);
        }
        gestureAnimId = requestAnimationFrame(stepGesture);

        gestureTimer = setTimeout(() => {
            if (loopGesture) runGesture(type);
        }, duration * 1000 + 180);
    }

    function applyPreset(key) {
        const p = PRESETS[key];
        if (!p) return;
        stopGesture();
        ['thickness_mm', 'edge_dist_1_m', 'edge_dist_2_m', 'sliding_velocity', 'normal_force', 'stretch_strain'].forEach(name => {
            if (p[name] !== undefined) setParamValue(name, p[name]);
        });
        if (p.gesture) runGesture(p.gesture);
    }

    root.querySelector('#btnDemo').addEventListener('click', () => applyPreset('demo'));
    root.querySelector('#btnLoop').addEventListener('click', (e) => {
        loopGesture = !loopGesture;
        e.target.classList.toggle('active', loopGesture);
        if (loopGesture && !gestureTimer) runGesture('acceleratingChirpStretch');
    });
    root.querySelectorAll('[data-preset]').forEach(btn => {
        btn.addEventListener('click', () => applyPreset(btn.dataset.preset));
    });

    // Tactile Membrane Pointer Interaction
    function handlePadMove(clientX, clientY, isInitialDown = false) {
        const rect = padCanvas.getBoundingClientRect();
        const nx = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
        const ny = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
        const now = performance.now();

        if (pointerState.active) {
            const force = 0.6 + ny * 8.4;
            setParamValue('normal_force', force);

            if (!isInitialDown) {
                const dt = Math.max(0.004, (now - pointerState.lastMoveTime) / 1000.0);
                const dist = Math.hypot(nx - pointerState.lastX, ny - pointerState.lastY);
                if (dist > 0.0005) {
                    const vel = Math.min(1.45, (dist / dt) * 0.42);
                    setParamValue('sliding_velocity', vel);
                    pointerState.ripple = Math.min(1.0, vel * 1.5);
                }
            }
        }

        pointerState.x = nx;
        pointerState.y = ny;
        pointerState.lastX = nx;
        pointerState.lastY = ny;
        pointerState.lastMoveTime = now;
    }

    padCanvas.addEventListener('pointerdown', (e) => {
        stopGesture();
        padCanvas.setPointerCapture(e.pointerId);
        pointerState.active = true;
        patchConnection.sendEventOrValue('touch_active', 1.0);
        handlePadMove(e.clientX, e.clientY, true);
    });

    padCanvas.addEventListener('pointermove', (e) => {
        if (!pointerState.active) return;
        handlePadMove(e.clientX, e.clientY, false);
    });

    function releasePad() {
        if (!pointerState.active) return;
        pointerState.active = false;
        patchConnection.sendEventOrValue('touch_active', 0.0);
        setParamValue('sliding_velocity', 0.0);
    }

    padCanvas.addEventListener('pointerup', releasePad);
    padCanvas.addEventListener('pointercancel', releasePad);

    // Flat 2-Color (#ff00ff / #ffff00) Render Loop
    const padCtx = padCanvas.getContext('2d');
    const scopeCtx = scopeCanvas.getContext('2d');

    function renderLoop(ts) {
        if (pointerState.active && (ts - pointerState.lastMoveTime) > 42) {
            if (paramValues.sliding_velocity > 0.0) {
                setParamValue('sliding_velocity', 0.0);
            }
        }

        // 1. Tactile Pad Render
        const pw = padCanvas.width;
        const ph = padCanvas.height;
        padCtx.fillStyle = '#ff00ff';
        padCtx.fillRect(0, 0, pw, ph);

        const strain = paramValues.stretch_strain;
        const vel = paramValues.sliding_velocity;
        const force = paramValues.normal_force;
        const cx = pointerState.x * pw;
        const cy = pointerState.y * ph;

        // Minimalistic Flat Grid
        const cols = 10;
        const rows = 10;
        const stretchFactor = 1.0 + strain * 0.22;
        padCtx.strokeStyle = 'rgba(255, 255, 0, 0.25)';
        padCtx.lineWidth = 1.5;

        for (let i = 1; i < cols; i++) {
            const x = ((i / cols - 0.5) * stretchFactor + 0.5) * pw;
            padCtx.beginPath();
            padCtx.moveTo(x, 0);
            padCtx.lineTo(x, ph);
            padCtx.stroke();
        }
        for (let j = 1; j < rows; j++) {
            const y = (j / rows) * ph;
            padCtx.beginPath();
            padCtx.moveTo(0, y);
            padCtx.lineTo(pw, y);
            padCtx.stroke();
        }

        // Friction Ripple Rings
        pointerState.ripple *= 0.94;
        const amp = Math.max(pointerState.ripple, vel * 0.9);
        if (amp > 0.01) {
            padCtx.strokeStyle = '#ffff00';
            padCtx.lineWidth = 2.5;
            for (let k = 1; k <= 3; k++) {
                const rad = ((ts * 0.16 + k * 34) % 110) * (0.6 + amp);
                padCtx.beginPath();
                padCtx.arc(cx, cy, rad, 0, Math.PI * 2);
                padCtx.stroke();
            }
        }

        // Solid Yellow Contact Puck
        padCtx.fillStyle = '#ffff00';
        padCtx.beginPath();
        padCtx.arc(cx, cy, 10 + force * 1.1, 0, Math.PI * 2);
        padCtx.fill();

        padCtx.fillStyle = '#ffff00';
        padCtx.font = 'bold 12px monospace';
        padCtx.fillText(`X: VEL ${vel.toFixed(2)} m/s   Y: FORCE ${force.toFixed(1)} N`, 14, ph - 14);

        // 2. Scope View Render (when active)
        if (scopeCanvas.style.display !== 'none') {
            const sw = scopeCanvas.width;
            const sh = scopeCanvas.height;
            scopeCtx.fillStyle = '#ff00ff';
            scopeCtx.fillRect(0, 0, sw, sh);

            scopeCtx.strokeStyle = '#ffff00';
            scopeCtx.lineWidth = 2;
            scopeCtx.beginPath();
            scopeCtx.moveTo(0, sh * 0.5);
            scopeCtx.lineTo(sw, sh * 0.5);
            scopeCtx.stroke();

            const len = scopeData.stage4.length;
            if (len > 0) {
                scopeCtx.lineWidth = 3.5;
                scopeCtx.beginPath();
                for (let i = 0; i < len; i++) {
                    const x = (i / (len - 1)) * sw;
                    const y = sh * 0.5 - scopeData.stage4[i] * (sh * 0.42);
                    if (i === 0) scopeCtx.moveTo(x, y);
                    else scopeCtx.lineTo(x, y);
                }
                scopeCtx.stroke();
            }

            scopeCtx.fillStyle = '#ffff00';
            scopeCtx.font = 'bold 12px monospace';
            scopeCtx.fillText(
                `F0: ${latestTelemetry[0].toFixed(1)}Hz | C: ${latestTelemetry[2].toFixed(1)}m/s | TAU: ${latestTelemetry[3].toFixed(1)}/${latestTelemetry[4].toFixed(1)}ms`,
                14, 24
            );
        }

        requestAnimationFrame(renderLoop);
    }

    requestAnimationFrame(renderLoop);
    return root;
}