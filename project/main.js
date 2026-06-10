import './style.css'

// ─────────────────────────────────────────
// AUDIO ENGINE
// ─────────────────────────────────────────

let audioCtx = null

function getAudioCtx() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)()
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume()
  }
  return audioCtx
}

// Frequency from MIDI: f = 440 * 2^((n - 69) / 12)
function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12)
}

function playNote(midi, duration = 1.2) {
  const ctx = getAudioCtx()
  const freq = midiToFreq(midi)

  const osc = ctx.createOscillator()
  const gain = ctx.createGain()

  osc.type = 'sine'
  osc.frequency.setValueAtTime(freq, ctx.currentTime)

  // Attack, sustain, fade out
  gain.gain.setValueAtTime(0, ctx.currentTime)
  gain.gain.linearRampToValueAtTime(0.45, ctx.currentTime + 0.01)
  gain.gain.setValueAtTime(0.45, ctx.currentTime + duration * 0.6)
  gain.gain.linearRampToValueAtTime(0, ctx.currentTime + duration)

  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(ctx.currentTime)
  osc.stop(ctx.currentTime + duration)
}

function playChord(midis, duration = 1.5) {
  midis.forEach(m => playNote(m, duration))
}

// ─────────────────────────────────────────
// DATA
// ─────────────────────────────────────────

const SOLFEGE = ['do', '', 're', '', 'mi', 'fa', '', 'sol', '', 'la', '', 'si']
const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

function noteName(midi) {
  const pc = midi % 12
  const oct = Math.floor(midi / 12) - 1
  return NOTE_NAMES[pc] + oct
}

const BLACK_PCS = new Set([1, 3, 6, 8, 10])
function isBlack(midi) {
  return BLACK_PCS.has(midi % 12)
}

// Display piano from C2 (36) to C6 (84) for compact view
const FIRST_MIDI = 36
const LAST_MIDI = 84

// 主要和弦（始终显示）
const PRIMARY_CHORDS = [
  { name: 'C', label: 'C 大三和弦', notes: [60, 64, 67] },
  { name: 'G', label: 'G 大三和弦', notes: [67, 71, 74] },
  { name: 'Am', label: 'Am 小三和弦', notes: [69, 72, 76] },
  { name: 'F', label: 'F 大三和弦', notes: [65, 69, 72] },
]

// 扩展和弦（折叠显示）
const EXTENDED_CHORDS = [
  { name: 'Dm', label: 'Dm 小三和弦', notes: [62, 65, 69] },
  { name: 'Em', label: 'Em 小三和弦', notes: [64, 67, 71] },
  { name: 'D', label: 'D 大三和弦', notes: [62, 66, 69] },
  { name: 'E', label: 'E 大三和弦', notes: [64, 68, 71] },
]

const ALL_CHORDS = [...PRIMARY_CHORDS, ...EXTENDED_CHORDS]

// ─────────────────────────────────────────
// RENDER
// ─────────────────────────────────────────

const midiToEl = {}

function buildWhiteKeyIndex() {
  const idx = {}
  let w = 0
  for (let m = FIRST_MIDI; m <= LAST_MIDI; m++) {
    if (!isBlack(m)) {
      idx[m] = w
      w++
    }
  }
  return idx
}

function renderPiano() {
  const pianoEl = document.querySelector('.piano')
  if (!pianoEl) return

  const whiteIdx = buildWhiteKeyIndex()
  const ww = 50 // white key width

  for (let midi = FIRST_MIDI; midi <= LAST_MIDI; midi++) {
    const pc = midi % 12
    const name = noteName(midi)
    const sol = SOLFEGE[pc]
    const black = isBlack(midi)

    const el = document.createElement('div')
    el.className = black ? 'key-black' : 'key-white'
    el.dataset.midi = midi

    // Labels
    const nameEl = document.createElement('div')
    nameEl.className = 'note-name'
    nameEl.textContent = name

    const solEl = document.createElement('div')
    solEl.className = 'solfege'
    solEl.textContent = sol

    el.appendChild(nameEl)
    el.appendChild(solEl)

    if (black) {
      // Position black key between white keys
      let prevWhiteIdx = -1
      for (let m2 = midi - 1; m2 >= FIRST_MIDI; m2--) {
        if (!isBlack(m2)) {
          prevWhiteIdx = whiteIdx[m2]
          break
        }
      }
      const left = prevWhiteIdx * (ww + 2) + ww - 16
      el.style.left = left + 'px'
    }

    // Events
    const trigger = () => {
      playNote(midi)
      highlightNote(midi, 900)
    }
    el.addEventListener('mousedown', e => {
      e.preventDefault()
      trigger()
    })
    el.addEventListener('touchstart', e => {
      e.preventDefault()
      trigger()
    }, { passive: false })

    pianoEl.appendChild(el)
    midiToEl[midi] = el
  }
}

function highlightOn(midi) {
  const el = midiToEl[midi]
  if (el) el.classList.add('active')
}

function highlightOff(midi) {
  const el = midiToEl[midi]
  if (el) el.classList.remove('active')
}

function highlightNote(midi, duration = 800) {
  highlightOn(midi)
  setTimeout(() => highlightOff(midi), duration)
}

function createChordButton(chord) {
  const btn = document.createElement('button')
  btn.className = 'chord-btn'
  btn.innerHTML = `
    <span>${chord.label}</span>
    <span class="chord-notes">${chord.notes.map(noteName).join(' · ')}</span>
  `
  btn.addEventListener('click', () => {
    playChord(chord.notes)
    chord.notes.forEach(m => highlightNote(m, 1200))
    btn.classList.add('playing')
    setTimeout(() => btn.classList.remove('playing'), 1200)
  })
  return btn
}

function renderChords() {
  const container = document.querySelector('.chord-buttons')
  if (!container) return

  // 渲染主要和弦
  PRIMARY_CHORDS.forEach(chord => {
    container.appendChild(createChordButton(chord))
  })

  // 添加"其他"按钮
  const moreBtn = document.createElement('button')
  moreBtn.className = 'more-chords-btn'
  moreBtn.innerHTML = `
    <span>其他</span>
    <span class="toggle-icon">▼</span>
  `
  moreBtn.addEventListener('click', e => {
    e.stopPropagation()
    toggleChordPanel()
    moreBtn.classList.toggle('open')
  })
  container.appendChild(moreBtn)
}

function toggleChordPanel() {
  const overlay = document.querySelector('.chord-panel-overlay')
  const panel = document.querySelector('.chord-panel')
  if (!overlay || !panel) return

  overlay.classList.toggle('active')
  panel.classList.toggle('active')
}

function renderKnowledgeSection() {
  return `
    <section class="knowledge-section">
      <h2>📚 钢琴基础知识</h2>
      <div class="knowledge-grid">
        <div class="knowledge-item">
          <h3>键盘规则</h3>
          <p>钢琴标准键盘为88键，由白键和黑键组成。白键对应C、D、E、F、G、A、B七个音符，黑键为升降音（#/♭）。</p>
        </div>
        <div class="knowledge-item">
          <h3>中央C位置</h3>
          <p>中央C（C4）是钢琴的中间位置，也是最常用的参考音。位于键盘中心，靠近钢琴商标。</p>
        </div>
        <div class="knowledge-item">
          <h3>左右手指法</h3>
          <ul>
            <li><strong>左手：</strong>通常弹低音和和弦</li>
            <li><strong>右手：</strong>通常弹旋律和高音</li>
            <li><strong>拇指：</strong>1号，小指：5号</li>
          </ul>
        </div>
        <div class="knowledge-item">
          <h3>识谱基础</h3>
          <ul>
            <li>五线谱上方为高音，下方为低音</li>
            <li>每条线和间都代表一个音符</li>
            <li>黑点表示音符时值</li>
          </ul>
        </div>
        <div class="knowledge-item">
          <h3>练习建议</h3>
          <ul>
            <li>从C调开始学习</li>
            <li>掌握基本指法后才开始弹奏</li>
            <li>每天坚持15-30分钟练习</li>
            <li>从简单旋律开始进阶</li>
          </ul>
        </div>
        <div class="knowledge-item">
          <h3>和弦入门</h3>
          <p>点击下方和弦按钮听取示例。常用大三和弦（C、G、D、E）和小三和弦（Am、Em、Dm）构成大部分流行音乐。</p>
        </div>
      </div>
    </section>
  `
}

function renderUI() {
  const app = document.querySelector('#app')

  app.innerHTML = `
    <h1>🎹 钢琴键盘可视化练习工具</h1>

    ${renderKnowledgeSection()}

    <div class="piano-container">
      <div class="piano-wrapper">
        <div class="piano"></div>
      </div>
    </div>

    <div class="chord-section">
      <h2>常用和弦</h2>
      <div class="chord-buttons"></div>
    </div>

    <div class="chord-panel-overlay"></div>
    <div class="chord-panel">
      <h3>
        <span>更多和弦</span>
        <button class="close-btn">×</button>
      </h3>
      <div class="chord-panel-grid"></div>
    </div>
  `

  renderPiano()
  renderChords()
  renderExtendedChords()
  scrollToCenter()
  setupChordPanelEvents()
  setupKnowledgeModuleInteractions()
}

function scrollToCenter() {
  const wrapper = document.querySelector('.piano-wrapper')
  if (!wrapper) return
  // Scroll to roughly center the keyboard
  wrapper.scrollLeft = wrapper.scrollWidth / 2 - wrapper.clientWidth / 2
}

// ─────────────────────────────────────────
// KEYBOARD INPUT
// ─────────────────────────────────────────

const KB_MAP = {
  'a': 60, 'w': 61, 's': 62, 'e': 63, 'd': 64, 'f': 65, 't': 66, 'g': 67,
  'y': 68, 'h': 69, 'u': 70, 'j': 71, 'k': 72, 'o': 73, 'l': 74, 'p': 75,
}

document.addEventListener('keydown', e => {
  if (e.repeat) return
  const key = e.key.toLowerCase()
  const midi = KB_MAP[key]
  if (!midi) return
  if (midi < FIRST_MIDI || midi > LAST_MIDI) return

  playNote(midi)
  highlightOn(midi)
})

document.addEventListener('keyup', e => {
  const key = e.key.toLowerCase()
  const midi = KB_MAP[key]
  if (!midi) return
  highlightOff(midi)
})

// ─────────────────────────────────────────
// EXTENDED CHORDS & PANEL
// ─────────────────────────────────────────

function renderExtendedChords() {
  const grid = document.querySelector('.chord-panel-grid')
  if (!grid) return

  EXTENDED_CHORDS.forEach(chord => {
    grid.appendChild(createChordButton(chord))
  })
}

function setupChordPanelEvents() {
  const overlay = document.querySelector('.chord-panel-overlay')
  const panel = document.querySelector('.chord-panel')
  const closeBtn = document.querySelector('.chord-panel .close-btn')

  if (overlay) {
    overlay.addEventListener('click', () => {
      toggleChordPanel()
      const moreBtn = document.querySelector('.more-chords-btn')
      if (moreBtn) moreBtn.classList.remove('open')
    })
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      toggleChordPanel()
      const moreBtn = document.querySelector('.more-chords-btn')
      if (moreBtn) moreBtn.classList.remove('open')
    })
  }
}

// ─────────────────────────────────────────
// KNOWLEDGE MODULE INTERACTIONS
// ─────────────────────────────────────────

let activeModule = null

function setupKnowledgeModuleInteractions() {
  const modules = document.querySelectorAll('.knowledge-item')

  modules.forEach(module => {
    module.addEventListener('click', (e) => {
      e.stopPropagation()

      // If clicking the same module, collapse it
      if (activeModule === module) {
        collapseModule(module)
        activeModule = null
        return
      }

      // If there's an active module, collapse it first
      if (activeModule) {
        collapseModule(activeModule)
      }

      // Expand the clicked module
      expandModule(module)
      activeModule = module
    })
  })

  // Click outside to collapse
  document.addEventListener('click', (e) => {
    if (activeModule && !activeModule.contains(e.target)) {
      collapseModule(activeModule)
      activeModule = null
    }
  })

  // Prevent clicks on knowledge section header from collapsing
  const knowledgeHeader = document.querySelector('.knowledge-section h2')
  if (knowledgeHeader) {
    knowledgeHeader.addEventListener('click', (e) => {
      e.stopPropagation()
    })
  }
}

function expandModule(module) {
  const allModules = document.querySelectorAll('.knowledge-item')

  // Add active class to clicked module
  module.classList.add('module-active')

  // Dim all other modules
  allModules.forEach(m => {
    if (m !== module) {
      m.classList.add('module-dimmed')
    }
  })
}

function collapseModule(module) {
  const allModules = document.querySelectorAll('.knowledge-item')

  // Remove active class
  module.classList.remove('module-active')

  // Remove dimmed class from all modules
  allModules.forEach(m => {
    m.classList.remove('module-dimmed')
  })
}

// ─────────────────────────────────────────
// PORTRAIT MODE DETECTION
// ─────────────────────────────────────────

function checkOrientation() {
  const isPortrait = window.innerHeight > window.innerWidth
  const isPhone = window.innerWidth < 768

  if (isPhone && isPortrait) {
    showPortraitAlert()
  } else {
    hidePortraitAlert()
  }
}

function showPortraitAlert() {
  let alert = document.querySelector('.portrait-alert-box')
  if (!alert) {
    alert = document.createElement('div')
    alert.className = 'portrait-alert-box'
    alert.innerHTML = `
      <div class="portrait-alert-content">
        <h2>📱 旋转屏幕</h2>
        <p>请将设备旋转至横屏模式<br>获得最佳的钢琴练习体验</p>
      </div>
    `
    document.body.appendChild(alert)
  }
  alert.style.display = 'flex'
  document.body.classList.add('portrait-alert')
  document.querySelector('#app').style.display = 'none'
}

function hidePortraitAlert() {
  const alert = document.querySelector('.portrait-alert-box')
  if (alert) alert.style.display = 'none'
  document.body.classList.remove('portrait-alert')
  document.querySelector('#app').style.display = 'flex'
}

// ─────────────────────────────────────────
// INIT
// ─────────────────────────────────────────

renderUI()
checkOrientation()

// 监听屏幕旋转和窗口大小变化
window.addEventListener('orientationchange', checkOrientation)
window.addEventListener('resize', checkOrientation)
