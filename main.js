// ============================================================================
// 高校情報I 第5章・データベース体験型ラボ（思考必須・連打クリア防止・実践操作版）
// 『データベース食堂の表結合キッチン 〜主キー伝票と結合・選択・射影ラボ〜』
// ============================================================================

const AudioContextClass = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;
let isMuted = true;

const bgmMain = new Audio('./bgm_main.mp3');
bgmMain.loop = true;
bgmMain.volume = 0.32;
const bgmTitle = bgmMain;
let currentBgm = bgmMain;

function initAudio() {
  if (!audioCtx && AudioContextClass) audioCtx = new AudioContextClass();
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
}

function playBgm(track) {
  currentBgm = track;
  if (!isMuted && currentBgm) currentBgm.play().catch(() => {});
}

function toggleBgm() {
  initAudio();
  isMuted = !isMuted;
  const btn = document.getElementById('btn-bgm-toggle');
  if (isMuted) {
    if (currentBgm) currentBgm.pause();
    if (btn) btn.textContent = '🔇 BGM: OFF';
  } else {
    if (currentBgm) currentBgm.play().catch(() => {});
    if (btn) btn.textContent = '🔊 BGM: ON';
    playSe('click');
  }
}

function playSe(type) {
  if (isMuted) return;
  initAudio();
  if (!audioCtx) return;
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);

  if (type === 'click') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.06);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.06);
    osc.start(now);
    osc.stop(now + 0.06);
  } else if (type === 'success') {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(523.25, now);
    osc.frequency.setValueAtTime(659.25, now + 0.07);
    osc.frequency.setValueAtTime(783.99, now + 0.14);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.28);
    osc.start(now);
    osc.stop(now + 0.28);
  } else if (type === 'alert') {
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.linearRampToValueAtTime(130, now + 0.22);
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.22);
    osc.start(now);
    osc.stop(now + 0.22);
  } else if (type === 'fanfare') {
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.type = 'triangle';
      o.connect(g);
      g.connect(audioCtx.destination);
      o.frequency.setValueAtTime(freq, now + idx * 0.09);
      g.gain.setValueAtTime(0.16, now + idx * 0.09);
      g.gain.linearRampToValueAtTime(0.01, now + idx * 0.09 + 0.25);
      o.start(now + idx * 0.09);
      o.stop(now + idx * 0.09 + 0.25);
    });
  }
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// ============================================================================
// 状態管理（飛び級ロック ＆ ミス時リセット）
// ============================================================================
const state = {
  currentStep: 0,
  unlockedStep: 0,
  trustScore: 100,
  step1: {
    fileTested: false,
    dbSynced: false,
    quizSolved: {}
  },
  step2: {
    lockSolved: false,
    propSolved: {},
    recSolved: {}
  },
  step3: {
    structSolved: {},
    keySolved: {}
  },
  step4: {
    phase: 1, // 1: 結合選択, 2: 行選択, 3: 列射影, 4: 完了
    joinOpPicked: false,
    pickedRows: {}, // index -> bool
    projectOpPicked: false,
    pickedCols: {}  // colKey -> bool
  }
};

const STEP_META = [
  {
    speaker: 'cat',
    role: '🥘 店主トマトマン',
    status: 'STEP 1: 一元管理とDB活用',
    msg: 'まずは「別々のファイル管理」と「DB一元管理」の両方を実験だ！下の3問パズルは1つでも間違えるとシャッフルされて最初からになるからよく読んで選べよ！',
    hint: 'Webブラウザに保存される小さなデータは「Cookie」、履歴からおすすめを出すのは「レコメンド機能」、大量データから未知の法則を発掘するのは「データマイニング」です。',
    kps: [
      '<strong>DB一元管理の利点</strong>：変更時に<strong>1箇所を更新するだけ</strong>で全員が最新データを共有できる',
      '<strong>Cookie / レコメンド</strong>：Web閲覧履歴の記録と、履歴に基づくおすすめ提案',
      '<strong>データマイニング</strong>：大量データから統計やAIで未知の法則・関連性を発掘'
    ]
  },
  {
    speaker: 'shiba',
    role: '🐕 DBMSシバ管理長',
    status: 'STEP 2: DBMSの5性質と障害復旧',
    msg: '同時注文パニックを排他制御で防いだら、DBMSの5性質と「バックアップ・リストア・リカバリ」の仕分けだワン！適当に押すとリセットされるワン！',
    hint: '同時アクセス制御＝一貫性、プログラムとデータの分離＝独立性、データの正確さ＝整合性。複製保存＝バックアップ、複製から戻す＝リストア、更新履歴ログで直前に戻す＝リカバリです。',
    kps: [
      '<strong>DBMSの5性質</strong>：<strong>独立性・整合性・機密性・一貫性・可用性</strong>',
      '<strong>リストア</strong>：<strong>バックアップ（複製）</strong>を使って保存時点の状態に戻す',
      '<strong>リカバリ</strong>：<strong>更新履歴（ログ）</strong>を使って障害発生直前の状態に復旧する'
    ]
  },
  {
    speaker: 'cat',
    role: '🥘 店主トマトマン',
    status: 'STEP 3: 構造化データと3つのキー',
    msg: '横の行（レコード）と縦の列（カラム）、そして「主キー・複合キー・外部キー」の仕分けだ！1つでも間違えると3問ともリセットされるぜ！',
    hint: '横の1行＝レコード、縦の1列＝カラム、非構造化データ対応＝NoSQL。重複・空欄NGで1行を特定＝主キー、複数列の組み合わせ＝複合キー、他表の主キーを参照＝外部キーです。',
    kps: [
      '<strong>構造化データ</strong>：表形式のデータ（横の行＝<strong>レコード</strong>、縦の列＝<strong>カラム</strong>）',
      '<strong>非構造化データとNoSQL</strong>：画像・音声・動画など表以外のデータを高速処理',
      '<strong>主キー（重複・空欄NG）</strong>／<strong>複合キー（複数列で特定）</strong>／<strong>外部キー（他表と連結）</strong>'
    ]
  },
  {
    speaker: 'shiba',
    role: '🐕 DBMSシバ管理長',
    status: 'STEP 4: 結合・選択・射影キッチン',
    msg: '最後は自分の手で表を調理するワン！①どのキーで【結合】するか選び、②表の「総務部」の行をクリックして【選択】し、③必要な3列をクリックして【射影】するワン！',
    hint: '工程1：操作は「結合」、共通キーは「部署コード」。工程2：操作は「選択」、表の「高橋（総務部）」と「伊藤（総務部）」の2行をクリック。工程3：操作は「射影」、「*社員コード」「氏名」「内線番号」の3列をクリック！',
    kps: [
      '<strong>結合</strong>：複数の表を共通の項目（主キーと外部キー）で結びつける',
      '<strong>選択</strong>：条件に合致する<strong>行（レコード／横）</strong>を取り出す',
      '<strong>射影</strong>：必要な<strong>列（カラム／縦）</strong>だけを取り出す'
    ]
  }
];

function renderGroupQuiz(containerId, items, solvedMap, onSelectHandlerName) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = items.map(item => {
    const isSolved = !!solvedMap[item.id];
    const opts = isSolved ? item.options : shuffleArray(item.options);
    return `
      <div class="quiz-subcard ${isSolved ? 'solved' : ''}" id="${containerId}-card-${item.id}">
        <div class="quiz-subcard-title">${isSolved ? '✅ ' : '❓ '}${item.q}</div>
        <div class="opt-pill-row">
          ${opts.map(opt => `
            <button type="button"
              class="opt-pill-btn ${isSolved && opt === item.ans ? 'selected-ok' : ''}"
              ${isSolved ? 'disabled' : ''}
              onclick="${onSelectHandlerName}('${item.id}', '${opt}')">
              ${opt}
            </button>
          `).join('')}
        </div>
      </div>
    `;
  }).join('');
}

function showScreen(screenName) {
  playSe('click');
  document.querySelectorAll('.screen-view').forEach(el => el.classList.remove('active'));
  if (screenName === 'title') {
    document.getElementById('screen-title').classList.add('active');
    playBgm(bgmTitle);
  } else if (screenName === 'lab') {
    document.getElementById('screen-lab').classList.add('active');
    playBgm(bgmMain);
  } else if (screenName === 'clear') {
    document.getElementById('screen-clear').classList.add('active');
    playBgm(bgmTitle);
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function startLab() {
  showScreen('lab');
  jumpToStep(0);
}

function tryJumpToStep(stepIdx) {
  if (stepIdx > state.unlockedStep) {
    playSe('alert');
    setGuideSpeech(`STEP ${stepIdx + 1} はまだロックされているぜ！先に現在のステップのミッションをクリアしよう！`, '🔒 ロック中');
    return;
  }
  jumpToStep(stepIdx);
}

function unlockStep(stepIdx) {
  if (stepIdx > state.unlockedStep) {
    state.unlockedStep = stepIdx;
  }
  const tabs = document.getElementById('step-tabs').children;
  for (let i = 0; i <= state.unlockedStep; i++) {
    if (tabs[i]) {
      tabs[i].classList.remove('locked');
      const numSpan = tabs[i].querySelector('.tab-num');
      if (numSpan) numSpan.textContent = `STEP ${i + 1}`;
    }
  }
}

function jumpToStep(stepIdx) {
  playSe('click');
  state.currentStep = stepIdx;
  document.querySelectorAll('.step-tab').forEach((tab, idx) => {
    tab.classList.toggle('active', idx === stepIdx);
  });
  document.querySelectorAll('.step-panel').forEach((panel, idx) => {
    panel.classList.toggle('active', idx === stepIdx);
  });
  updateSidebar(stepIdx);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function updateSidebar(stepIdx) {
  const meta = STEP_META[stepIdx];
  const box = document.getElementById('guide-box');
  const avatar = document.getElementById('guide-avatar-img');
  box.setAttribute('data-speaker', meta.speaker);
  avatar.src = meta.speaker === 'cat' ? 'tomato_master.jpg' : 'shiba_guardian.jpg';
  document.getElementById('guide-role-tag').textContent = meta.role;
  document.getElementById('guide-status-pill').textContent = meta.status;
  document.getElementById('guide-message').textContent = meta.msg;
  document.getElementById('hint-content').textContent = meta.hint;
  document.getElementById('kp-list').innerHTML = meta.kps.map(k => `<li>${k}</li>`).join('');
}

function setGuideSpeech(text, statusText = '💡 実況ナビ') {
  document.getElementById('guide-message').textContent = text;
  document.getElementById('guide-status-pill').textContent = statusText;
}

function adjustTrust(delta) {
  state.trustScore = Math.max(50, Math.min(100, state.trustScore + delta));
  document.getElementById('trust-score').textContent = state.trustScore;
}

// ============================================================================
// STEP 1: 個別ファイル管理 vs データベース一元管理 ＆ 3問連続パズル
// ============================================================================
const STEP1_QUIZ_ITEMS = [
  {
    id: 'q1',
    q: 'Q1. Webサーバから送られ、利用者のWebブラウザ側に保存される小さな履歴データ（ログイン保持等に利用）は？',
    options: ['Cookie（クッキー）', 'レコメンド機能', 'データマイニング', 'リストア'],
    ans: 'Cookie（クッキー）'
  },
  {
    id: 'q2',
    q: 'Q2. 閲覧履歴や購買履歴のデータベースを分析し、利用者の好みに合う商品を自動で提案する機能は？',
    options: ['Cookie（クッキー）', 'レコメンド機能', 'データマイニング', '排他制御'],
    ans: 'レコメンド機能'
  },
  {
    id: 'q3',
    q: 'Q3. 蓄積された大量データから、統計学やAIを用いて未知の法則・規則性・関連性を発掘する技術は？',
    options: ['Cookie（クッキー）', 'レコメンド機能', 'データマイニング', 'リカバリ'],
    ans: 'データマイニング'
  }
];

function triggerFileDesync() {
  playSe('alert');
  state.step1.fileTested = true;
  document.getElementById('term-price-1').textContent = '650円 (更新済)';
  document.getElementById('term-price-2').textContent = '500円 (未更新!)';
  document.getElementById('term-price-3').textContent = '500円 (未更新!)';
  document.getElementById('term-card-1').className = 'terminal-card synced';
  document.getElementById('term-card-2').className = 'terminal-card desync';
  document.getElementById('term-card-3').className = 'terminal-card desync';
  document.getElementById('btn-file-update').classList.add('correct');

  document.getElementById('step1-sync-status').textContent = '⚠️ 更新漏れで価格不一致パニック発生！';
  const fb = document.getElementById('step1-sync-feedback');
  fb.className = 'feedback-banner fb-err';
  fb.innerHTML = '💥 <strong>個別ファイル管理の弱点</strong>：別々のファイルで管理すると、変更時にすべてのファイルを修正する手間がかかり、更新漏れ（データの不整合）が起きます！続けて「✨ データベース一元管理」を押そう！';
  checkStep1Completion();
}

function triggerDbSync() {
  if (!state.step1.fileTested) {
    playSe('alert');
    const fb = document.getElementById('step1-sync-feedback');
    fb.className = 'feedback-banner fb-err';
    fb.innerHTML = '⚠️ まずは左の<strong>「💥 別々のファイル管理で値上げを試す」</strong>を押して、個別ファイル管理でどんな問題が起きるか確認しよう！';
    return;
  }
  playSe('success');
  state.step1.dbSynced = true;
  ['1', '2', '3'].forEach(id => {
    document.getElementById(`term-price-${id}`).textContent = '650円 (DB同期✨)';
    document.getElementById(`term-card-${id}`).className = 'terminal-card synced';
  });
  document.getElementById('btn-db-update').classList.add('correct');
  document.getElementById('step1-sync-status').textContent = '✅ DB一元管理：1箇所更新で全端末に即時反映！';
  const fb = document.getElementById('step1-sync-feedback');
  fb.className = 'feedback-banner fb-ok';
  fb.innerHTML = '⭕ <strong>データベース一元管理の利点</strong>：データを共有・一元管理すれば、変更時に<strong>「1箇所を更新するだけ」</strong>で全員が最新データを利用できます！';
  checkStep1Completion();
}

function answerStep1Quiz(qId, picked) {
  const item = STEP1_QUIZ_ITEMS.find(x => x.id === qId);
  const fb = document.getElementById('step1-quiz-feedback');
  if (picked === item.ans) {
    playSe('success');
    state.step1.quizSolved[qId] = true;
    const count = Object.keys(state.step1.quizSolved).length;
    document.getElementById('step1-quiz-progress').textContent = `連続正解: ${count} / 3`;
    fb.className = 'feedback-banner fb-ok';
    fb.innerHTML = `⭕ <strong>正解！</strong>（連続正解 ${count} / 3）`;
  } else {
    playSe('alert');
    adjustTrust(-5);
    state.step1.quizSolved = {};
    document.getElementById('step1-quiz-progress').textContent = '連続正解: 0 / 3';
    fb.className = 'feedback-banner fb-err';
    fb.innerHTML = '❌ <strong>不正解！連打クリア防止のため3問ともリセット＆シャッフルされました！</strong> 説明文をよく読んで1問ずつ選ぼう。';
  }
  renderGroupQuiz('step1-quiz-container', STEP1_QUIZ_ITEMS, state.step1.quizSolved, 'answerStep1Quiz');
  checkStep1Completion();
}

function checkStep1Completion() {
  const quizDone = Object.keys(state.step1.quizSolved).length === 3;
  if (state.step1.fileTested && state.step1.dbSynced && quizDone) {
    document.getElementById('step-tabs').children[0].classList.add('done');
    document.getElementById('step1-goal-pill').textContent = '✅ STEP 1 クリア！';
    document.getElementById('btn-next-step1').disabled = false;
    unlockStep(1);
  }
}

// ============================================================================
// STEP 2: DBMSの5性質パズル ＆ 障害復旧（バックアップ・リストア・リカバリ）
// ============================================================================
const STEP2_PROP_ITEMS = [
  {
    id: 'p1',
    q: 'トラブル①：2人が同時に同じデータを更新しようとして在庫数が狂った！同時アクセスでも矛盾を防ぐ性質は？',
    options: ['独立性', '整合性', '機密性', '一貫性', '可用性'],
    ans: '一貫性'
  },
  {
    id: 'p2',
    q: 'トラブル②：アプリのプログラムを改修したときにデータベースの構造まで影響を受けないように、プログラムとデータを分離する性質は？',
    options: ['独立性', '整合性', '機密性', '一貫性', '可用性'],
    ans: '独立性'
  },
  {
    id: 'p3',
    q: 'トラブル③：主キーの重複や異常値の入力を拒否し、データに矛盾がなく正確である状態を保つ性質は？',
    options: ['独立性', '整合性', '機密性', '一貫性', '可用性'],
    ans: '整合性'
  }
];

const STEP2_REC_ITEMS = [
  {
    id: 'r1',
    q: '対策①：障害に備えて、平常時に定期的にお店のデータの複製（コピー）を別媒体に保存しておく操作は？',
    options: ['バックアップ', 'リストア', 'リカバリ'],
    ans: 'バックアップ'
  },
  {
    id: 'r2',
    q: '対策②：落雷でデータが消えた際、保存しておいたバックアップ（複製データ）を使って「昨夜24時の保存時点の状態」に戻す操作は？',
    options: ['バックアップ', 'リストア', 'リカバリ'],
    ans: 'リストア'
  },
  {
    id: 'r3',
    q: '対策③：バックアップ以降の「更新履歴（ログ）」を用いて、障害発生直前（11:59）の特定時点の状態まで復旧する操作は？',
    options: ['バックアップ', 'リストア', 'リカバリ'],
    ans: 'リカバリ'
  }
];

function simulateConcurrentOrder(withLock) {
  const fb = document.getElementById('step2-lock-feedback');
  const status = document.getElementById('step2-lock-status');
  if (!withLock) {
    playSe('alert');
    status.textContent = '😱 残り在庫：-1個（多重販売バグ発生！）';
    fb.className = 'feedback-banner fb-err';
    fb.innerHTML = '💥 <strong>同時アクセス事故</strong>：排他制御なしで2人が同時に注文し、在庫が<strong>「-1個」</strong>になりました！隣の「🔒 DBMSの排他制御（ロック）をON」を押そう！';
  } else {
    playSe('success');
    state.step2.lockSolved = true;
    document.getElementById('btn-lock-order').classList.add('correct');
    status.textContent = '✅ 残り在庫：0個（排他制御で矛盾防止！）';
    fb.className = 'feedback-banner fb-ok';
    fb.innerHTML = '⭕ <strong>排他制御（ロック）成功！</strong> 更新中のデータをロックすることで、同時アクセスによる矛盾を防ぎました。下の2つの仕分けパズルを解こう！';
    checkStep2Completion();
  }
}

function answerStep2PropQuiz(qId, picked) {
  const item = STEP2_PROP_ITEMS.find(x => x.id === qId);
  const fb = document.getElementById('step2-prop-feedback');
  if (picked === item.ans) {
    playSe('success');
    state.step2.propSolved[qId] = true;
    const count = Object.keys(state.step2.propSolved).length;
    document.getElementById('step2-prop-progress').textContent = `連続正解: ${count} / 3`;
    fb.className = 'feedback-banner fb-ok';
    fb.innerHTML = `⭕ <strong>正解！</strong>（連続正解 ${count} / 3）`;
  } else {
    playSe('alert');
    adjustTrust(-5);
    state.step2.propSolved = {};
    document.getElementById('step2-prop-progress').textContent = '連続正解: 0 / 3';
    fb.className = 'feedback-banner fb-err';
    fb.innerHTML = '❌ <strong>不正解！3問ともリセット＆シャッフルされました！</strong> 同時アクセス制御＝一貫性、プログラムと分離＝独立性、正確で矛盾なし＝整合性です！';
  }
  renderGroupQuiz('step2-prop-quiz-container', STEP2_PROP_ITEMS, state.step2.propSolved, 'answerStep2PropQuiz');
  checkStep2Completion();
}

function answerStep2RecQuiz(qId, picked) {
  const item = STEP2_REC_ITEMS.find(x => x.id === qId);
  const fb = document.getElementById('step2-recovery-feedback');
  if (picked === item.ans) {
    playSe('success');
    state.step2.recSolved[qId] = true;
    const count = Object.keys(state.step2.recSolved).length;
    document.getElementById('step2-rec-progress').textContent = `連続正解: ${count} / 3`;
    fb.className = 'feedback-banner fb-ok';
    fb.innerHTML = `⭕ <strong>正解！</strong>（連続正解 ${count} / 3）`;
  } else {
    playSe('alert');
    adjustTrust(-5);
    state.step2.recSolved = {};
    document.getElementById('step2-rec-progress').textContent = '連続正解: 0 / 3';
    fb.className = 'feedback-banner fb-err';
    fb.innerHTML = '❌ <strong>不正解！リセットされました！</strong> 事前コピー＝バックアップ、コピーから戻す＝リストア、更新履歴ログで直前に戻す＝リカバリです！';
  }
  renderGroupQuiz('step2-rec-quiz-container', STEP2_REC_ITEMS, state.step2.recSolved, 'answerStep2RecQuiz');
  checkStep2Completion();
}

function checkStep2Completion() {
  const propDone = Object.keys(state.step2.propSolved).length === 3;
  const recDone = Object.keys(state.step2.recSolved).length === 3;
  if (state.step2.lockSolved && propDone && recDone) {
    document.getElementById('step-tabs').children[1].classList.add('done');
    document.getElementById('step2-goal-pill').textContent = '✅ STEP 2 クリア！';
    document.getElementById('btn-next-step2').disabled = false;
    unlockStep(2);
  }
}

// ============================================================================
// STEP 3: 構造化データ・非構造化データ ＆ 主キー・複合キー・外部キー
// ============================================================================
const STEP3_STRUCT_ITEMS = [
  {
    id: 's1',
    q: 'Q1. 二次元の表形式で整理された「構造化データ」において、横の1行分のデータのかたまりを何というか？',
    options: ['レコード', 'カラム', 'NoSQL', '非構造化データ'],
    ans: 'レコード'
  },
  {
    id: 's2',
    q: 'Q2. 構造化データの表において、縦の1列（属性）を何というか？',
    options: ['レコード', 'カラム', 'NoSQL', '非構造化データ'],
    ans: 'カラム'
  },
  {
    id: 's3',
    q: 'Q3. 音声・画像・動画などの「非構造化データ」やビッグデータを高速・柔軟に処理する、関係データベース以外のデータベースの総称は？',
    options: ['レコード', 'カラム', 'NoSQL', '主キー'],
    ans: 'NoSQL'
  }
];

const STEP3_KEY_ITEMS = [
  {
    id: 'k1',
    q: 'ミッション①：表の中で1行（レコード）を一意に識別するため、「値の重複」も「空欄（NULL）」も許されない項目は？',
    options: ['主キー', '複合キー', '外部キー'],
    ans: '主キー'
  },
  {
    id: 'k2',
    q: 'ミッション②：1つの項目だけでは行を特定できない場合に、「注文番号＋明細番号」のように複数の項目を組み合わせて特定するキーは？',
    options: ['主キー', '複合キー', '外部キー'],
    ans: '複合キー'
  },
  {
    id: 'k3',
    q: 'ミッション③：商品表の「分類コード」のように、他の表（分類表）の主キーを参照して表と表を関連付けるための項目は？',
    options: ['主キー', '複合キー', '外部キー'],
    ans: '外部キー'
  }
];

function answerStep3StructQuiz(qId, picked) {
  const item = STEP3_STRUCT_ITEMS.find(x => x.id === qId);
  const fb = document.getElementById('step3-struct-detail');
  if (picked === item.ans) {
    playSe('success');
    state.step3.structSolved[qId] = true;
    const count = Object.keys(state.step3.structSolved).length;
    document.getElementById('step3-struct-progress').textContent = `連続正解: ${count} / 3`;
    fb.className = 'feedback-banner fb-ok';
    fb.innerHTML = `⭕ <strong>正解！</strong>（連続正解 ${count} / 3）`;
  } else {
    playSe('alert');
    adjustTrust(-5);
    state.step3.structSolved = {};
    document.getElementById('step3-struct-progress').textContent = '連続正解: 0 / 3';
    fb.className = 'feedback-banner fb-err';
    fb.innerHTML = '❌ <strong>不正解！3問ともリセットされました！</strong> 横の行＝レコード、縦の列＝カラム、非構造化データの高速処理＝NoSQLです！';
  }
  renderGroupQuiz('step3-struct-quiz-container', STEP3_STRUCT_ITEMS, state.step3.structSolved, 'answerStep3StructQuiz');
  checkStep3Completion();
}

function answerStep3KeyQuiz(qId, picked) {
  const item = STEP3_KEY_ITEMS.find(x => x.id === qId);
  const fb = document.getElementById('step3-key-feedback');
  if (picked === item.ans) {
    playSe('success');
    state.step3.keySolved[qId] = true;
    const count = Object.keys(state.step3.keySolved).length;
    document.getElementById('step3-key-progress').textContent = `連続正解: ${count} / 3`;
    fb.className = 'feedback-banner fb-ok';
    fb.innerHTML = `⭕ <strong>正解！</strong>（連続正解 ${count} / 3）`;
  } else {
    playSe('alert');
    adjustTrust(-5);
    state.step3.keySolved = {};
    document.getElementById('step3-key-progress').textContent = '連続正解: 0 / 3';
    fb.className = 'feedback-banner fb-err';
    fb.innerHTML = '❌ <strong>不正解！3問ともリセット＆シャッフルされました！</strong> 単独で重複NG特定＝主キー、複数列で特定＝複合キー、他表を参照＝外部キーです！';
  }
  renderGroupQuiz('step3-key-quiz-container', STEP3_KEY_ITEMS, state.step3.keySolved, 'answerStep3KeyQuiz');
  checkStep3Completion();
}

function checkStep3Completion() {
  const sDone = Object.keys(state.step3.structSolved).length === 3;
  const kDone = Object.keys(state.step3.keySolved).length === 3;
  if (sDone && kDone) {
    document.getElementById('step-tabs').children[2].classList.add('done');
    document.getElementById('step3-goal-pill').textContent = '✅ STEP 3 クリア！';
    document.getElementById('btn-next-step3').disabled = false;
    unlockStep(3);
  }
}

// ============================================================================
// STEP 4: 結合・選択・射影 インタラクティブ調理キッチン（自分でキー・行・列を選ぶ）
// ============================================================================
const JOINED_ROWS = [
  { empCode: '10001', name: '鈴木', deptCode: '101', deptName: '人事部', ext: '2001' },
  { empCode: '10002', name: '高橋', deptCode: '103', deptName: '総務部', ext: '2003' },
  { empCode: '10003', name: '伊藤', deptCode: '103', deptName: '総務部', ext: '2003' },
  { empCode: '10004', name: '渡辺', deptCode: '102', deptName: '経理部', ext: '2002' }
];

function renderStep4Kitchen() {
  const ws = document.getElementById('step4-kitchen-workspace');
  const status = document.getElementById('step4-op-status');
  if (!ws) return;

  if (state.step4.phase === 1) {
    status.textContent = '工程 1 / 3：2つの表を1つに結びつけよう';
    const opOpts = shuffleArray(['選択', '射影', '結合']);
    const keyOpts = shuffleArray(['氏名', '部署コード', '内線番号']);
    ws.innerHTML = `
      <div style="display:grid; grid-template-columns: 1fr 1fr; gap:10px; margin-bottom:10px;">
        <div class="db-table-wrap">
          <div class="db-table-title">📑 ① 社員表</div>
          <table class="db-exp-table">
            <thead><tr><th class="pk-head">*社員コード</th><th>氏名</th><th class="fk-head">部署コード(FK)</th></tr></thead>
            <tbody>
              <tr><td>10001</td><td>鈴木</td><td>101</td></tr>
              <tr><td>10002</td><td>高橋</td><td>103</td></tr>
              <tr><td>10003</td><td>伊藤</td><td>103</td></tr>
              <tr><td>10004</td><td>渡辺</td><td>102</td></tr>
            </tbody>
          </table>
        </div>
        <div class="db-table-wrap">
          <div class="db-table-title">📑 ② 部署表</div>
          <table class="db-exp-table">
            <thead><tr><th class="pk-head">*部署コード</th><th>部署名</th><th>内線番号</th></tr></thead>
            <tbody>
              <tr><td>101</td><td>人事部</td><td>2001</td></tr>
              <tr><td>102</td><td>経理部</td><td>2002</td></tr>
              <tr><td>103</td><td>総務部</td><td>2003</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="quiz-subcard ${state.step4.joinOpPicked ? 'solved' : ''}">
        <div class="quiz-subcard-title">Step 1-A：複数の表を共通の項目で1つに結びつける操作は何というか？</div>
        <div class="opt-pill-row">
          ${opOpts.map(op => `
            <button type="button" class="opt-pill-btn ${state.step4.joinOpPicked && op === '結合' ? 'selected-ok' : ''}"
              ${state.step4.joinOpPicked ? 'disabled' : ''}
              onclick="pickPhase1Op('${op}')">${op}</button>
          `).join('')}
        </div>
      </div>

      <div class="quiz-subcard">
        <div class="quiz-subcard-title">Step 1-B：上の「社員表」と「部署表」を結びつける共通項目（キー）はどれか？</div>
        <div class="opt-pill-row">
          ${keyOpts.map(k => `
            <button type="button" class="opt-pill-btn" onclick="pickPhase1Key('${k}')">${k} で結びつける</button>
          `).join('')}
        </div>
      </div>
    `;
  } else if (state.step4.phase === 2) {
    status.textContent = '工程 2 / 3：条件「部署名 ＝ 総務部」の【行（横）】を取り出そう';
    const opOpts = shuffleArray(['選択', '射影', '結合']);
    ws.innerHTML = `
      <div class="db-table-wrap">
        <div class="db-table-title">
          <span>🔗 【結合後の表】下の表から「部署名 ＝ 総務部」の行をすべてクリックして選択しよう！</span>
          <span style="color:#fde047;">👆 行をクリックしてON/OFF</span>
        </div>
        <table class="db-exp-table">
          <thead>
            <tr><th class="pk-head">*社員コード</th><th>氏名</th><th class="fk-head">部署コード</th><th>部署名</th><th>内線番号</th></tr>
          </thead>
          <tbody>
            ${JOINED_ROWS.map((r, idx) => `
              <tr class="clickable-row ${state.step4.pickedRows[idx] ? 'user-picked' : ''}" onclick="togglePickRow(${idx})">
                <td>${state.step4.pickedRows[idx] ? '✅ ' : '⬜ '}${r.empCode}</td>
                <td>${r.name}</td>
                <td>${r.deptCode}</td>
                <td>${r.deptName}</td>
                <td>${r.ext}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <div class="quiz-subcard">
        <div class="quiz-subcard-title">Step 2：上で「総務部」の2行をクリックして選んだら、条件に合う【行（レコード）】を取り出す操作名を押して実行しよう！</div>
        <div class="opt-pill-row">
          ${opOpts.map(op => `
            <button type="button" class="opt-pill-btn" onclick="executePhase2Select('${op}')">「${op}」で選んだ行を取り出す</button>
          `).join('')}
        </div>
      </div>
    `;
  } else if (state.step4.phase === 3) {
    status.textContent = '工程 3 / 3：必要な3つの【列（縦）】だけを取り出そう';
    const cols = [
      { key: 'empCode', label: '社員コード' },
      { key: 'name', label: '氏名' },
      { key: 'deptCode', label: '部署コード' },
      { key: 'deptName', label: '部署名' },
      { key: 'ext', label: '内線番号' }
    ];
    const opOpts = shuffleArray(['選択', '射影', '結合']);
    ws.innerHTML = `
      <div class="db-table-wrap">
        <div class="db-table-title">
          <span>↔️ 【行の抽出後】ヘッダー（列タイトル）をクリックして、オーダーされた『社員コード・氏名・内線番号』の3列だけを選ぼう！</span>
          <span style="color:#fde047;">👆 列見出しをクリックしてON/OFF</span>
        </div>
        <table class="db-exp-table">
          <thead>
            <tr>
              ${cols.map(c => `
                <th class="clickable-col ${state.step4.pickedCols[c.key] ? 'user-picked-col' : ''}" onclick="togglePickCol('${c.key}')">
                  ${state.step4.pickedCols[c.key] ? '✅ ' : '⬜ '}${c.label}
                </th>
              `).join('')}
            </tr>
          </thead>
          <tbody>
            ${[JOINED_ROWS[1], JOINED_ROWS[2]].map(r => `
              <tr>
                ${cols.map(c => `<td class="${state.step4.pickedCols[c.key] ? 'col-cell-picked' : ''}">${r[c.key]}</td>`).join('')}
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <div class="quiz-subcard">
        <div class="quiz-subcard-title">Step 3：必要な3列（社員コード・氏名・内線番号）をクリックして選んだら、必要な【列（カラム）】を取り出す操作名を押して完成させよう！</div>
        <div class="opt-pill-row">
          ${opOpts.map(op => `
            <button type="button" class="opt-pill-btn" onclick="executePhase3Project('${op}')">「${op}」で選んだ列を取り出す</button>
          `).join('')}
        </div>
      </div>
    `;
  } else if (state.step4.phase === 4) {
    status.textContent = '✨ 全工程完了！【結合】➔【選択（行）】➔【射影（列）】完全達成！';
    ws.innerHTML = `
      <div class="db-table-wrap">
        <div class="db-table-title">
          <span>👑 【完成テーブル】総務部の「社員コード・氏名・内線番号」（2行 × 3列）</span>
          <span style="color:#6ee7b7;">三ツ星オーダー完成！</span>
        </div>
        <table class="db-exp-table">
          <thead>
            <tr><th class="pk-head">*社員コード</th><th class="pk-head">氏名</th><th class="pk-head">内線番号</th></tr>
          </thead>
          <tbody>
            <tr><td class="col-projected">10002</td><td class="col-projected">高橋</td><td class="col-projected">2003</td></tr>
            <tr><td class="col-projected">10003</td><td class="col-projected">伊藤</td><td class="col-projected">2003</td></tr>
          </tbody>
        </table>
      </div>
    `;
  }
}

function pickPhase1Op(op) {
  const fb = document.getElementById('step4-op-feedback');
  if (op === '結合') {
    playSe('success');
    state.step4.joinOpPicked = true;
    fb.className = 'feedback-banner fb-ok';
    fb.innerHTML = '⭕ 正解！複数の表を結びつける操作は<strong>【結合】</strong>です。続けて下の Step 1-B で「どの共通項目で結びつけるか」を選ぼう！';
  } else {
    playSe('alert');
    adjustTrust(-5);
    fb.className = 'feedback-banner fb-err';
    fb.innerHTML = `❌ 「${op}」ではありません！2つの表をガッチャンコして1つに結びつける操作を選ぼう！`;
  }
  renderStep4Kitchen();
}

function pickPhase1Key(keyName) {
  const fb = document.getElementById('step4-op-feedback');
  if (!state.step4.joinOpPicked) {
    playSe('alert');
    fb.className = 'feedback-banner fb-err';
    fb.innerHTML = '⚠️ 先に上の Step 1-A で、2つの表を結びつける操作名を選ぼう！';
    return;
  }
  if (keyName === '部署コード') {
    playSe('success');
    state.step4.phase = 2;
    fb.className = 'feedback-banner fb-ok';
    fb.innerHTML = '🔗 <strong>工程1【結合】成功！</strong> 共通項目「部署コード」で2つの表が1つに合体しました！次は<strong>表の中の「総務部」の行をすべてクリックして選択</strong>しよう！';
    setGuideSpeech('ナイス結合だワン！次は合体した表の中から、部署名が「総務部」の横の行（高橋・伊藤）をクリックしてチェックするワン！', '🔗 工程1突破');
  } else {
    playSe('alert');
    adjustTrust(-5);
    state.step4.joinOpPicked = false;
    fb.className = 'feedback-banner fb-err';
    fb.innerHTML = `❌ 「${keyName}」は両方の表に共通するキーではありません！社員表と部署表の両方にある共通の項目を見比べて最初から選ぼう！`;
  }
  renderStep4Kitchen();
}

function togglePickRow(rowIdx) {
  playSe('click');
  state.step4.pickedRows[rowIdx] = !state.step4.pickedRows[rowIdx];
  renderStep4Kitchen();
}

function executePhase2Select(op) {
  const fb = document.getElementById('step4-op-feedback');
  const r0 = !!state.step4.pickedRows[0];
  const r1 = !!state.step4.pickedRows[1];
  const r2 = !!state.step4.pickedRows[2];
  const r3 = !!state.step4.pickedRows[3];

  if (!r1 || !r2 || r0 || r3) {
    playSe('alert');
    adjustTrust(-5);
    fb.className = 'feedback-banner fb-err';
    fb.innerHTML = '⚠️ 表の行の選び方が違います！部署名が<strong>「総務部」</strong>である2行（10002 高橋、10003 伊藤）だけをクリックして ✅ にしよう！';
    return;
  }

  if (op === '選択') {
    playSe('success');
    state.step4.phase = 3;
    fb.className = 'feedback-banner fb-ok';
    fb.innerHTML = '↔️ <strong>工程2【選択】成功！</strong> 条件に合致する横の行（総務部の2行）だけを切り抜きました！最後は<strong>表の列見出しをクリックして必要な3列を選び、正しい操作名を押そう！</strong>';
    setGuideSpeech('スパーンと横の行を【選択】できたぜ！最後は表の上の列見出し（社員コード・氏名・内線番号）をクリックして、縦の列を抜く操作を選ぼう！', '↔️ 工程2突破');
  } else {
    playSe('alert');
    adjustTrust(-5);
    state.step4.pickedRows = {};
    fb.className = 'feedback-banner fb-err';
    fb.innerHTML = `❌ 「${op}」ではありません！条件に合う<strong>【横の行（レコード）】を取り出す操作</strong>はどれか、もう一度行を選んでから答えよう！（※「射影」は縦の列です）`;
  }
  renderStep4Kitchen();
}

function togglePickCol(colKey) {
  playSe('click');
  state.step4.pickedCols[colKey] = !state.step4.pickedCols[colKey];
  renderStep4Kitchen();
}

function executePhase3Project(op) {
  const fb = document.getElementById('step4-op-feedback');
  const p = state.step4.pickedCols;
  const rightCols = !!p.empCode && !!p.name && !!p.ext && !p.deptCode && !p.deptName;

  if (!rightCols) {
    playSe('alert');
    adjustTrust(-5);
    fb.className = 'feedback-banner fb-err';
    fb.innerHTML = '⚠️ 列の選び方が違います！オーダーされた<strong>『社員コード・氏名・内線番号』の3つの列見出しだけ</strong>をクリックして ✅ にしよう！（部署コードと部署名は不要です）';
    return;
  }

  if (op === '射影') {
    playSe('fanfare');
    state.step4.phase = 4;
    fb.className = 'feedback-banner fb-ok';
    fb.innerHTML = '🎉 <strong>工程3【射影】大成功！全工程クリア！</strong> 必要な縦の列（3列）だけを抜き出し、オーダー通りの表が完成しました！下のボタンから三ツ星認定証と合言葉を受け取ろう！';
    setGuideSpeech('完璧な調理だワン！【結合（表を結ぶ）】➔【選択（行を抜く）】➔【射影（列を抜く）】を自分の手で完全制覇したワン！', '👑 全工程制覇');
    document.getElementById('step-tabs').children[3].classList.add('done');
    document.getElementById('step4-goal-pill').textContent = '✅ 全ミッション達成！';
    document.getElementById('btn-finish-lab').disabled = false;
  } else {
    playSe('alert');
    adjustTrust(-5);
    state.step4.pickedCols = {};
    fb.className = 'feedback-banner fb-err';
    fb.innerHTML = `❌ 「${op}」ではありません！必要な<strong>【縦の列（カラム）】を取り出す操作</strong>はどれか、もう一度3つの列を選んでから答えよう！`;
  }
  renderStep4Kitchen();
}

// ============================================================================
// クリア画面 ＆ あいことばコピー ＆ 初期化
// ============================================================================
function completeLab() {
  playSe('fanfare');
  document.getElementById('clear-trust-val').textContent = `${state.trustScore}%`;
  const rankEl = document.getElementById('clear-rank-val');
  if (state.trustScore >= 90) {
    rankEl.textContent = 'Sランク：三ツ星DBマイスター👑';
  } else {
    rankEl.textContent = 'Aランク：熟練データシェフ✨';
  }
  showScreen('clear');
  launchConfetti();
}

function copyKeyword() {
  playSe('click');
  const kw = document.getElementById('classroom-keyword').textContent.trim();
  const msg = document.getElementById('copy-feedback-msg');
  const onCopied = () => {
    msg.textContent = '✅ コピー完了！Google Classroom に貼り付けて提出してね！';
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(kw).then(onCopied).catch(() => fallbackCopy(kw, onCopied));
  } else {
    fallbackCopy(kw, onCopied);
  }
}

function fallbackCopy(text, callback) {
  const ta = document.createElement('textarea');
  ta.value = text;
  document.body.appendChild(ta);
  ta.select();
  document.execCommand('copy');
  document.body.removeChild(ta);
  callback();
}

function openManualModal() {
  playSe('click');
  const m = document.getElementById('manual-modal');
  m.classList.remove('hidden');
  m.setAttribute('aria-hidden', 'false');
}

function closeManualModal() {
  playSe('click');
  const m = document.getElementById('manual-modal');
  m.classList.add('hidden');
  m.setAttribute('aria-hidden', 'true');
}

function launchConfetti() {
  const container = document.getElementById('confetti-container');
  container.innerHTML = '';
  const colors = ['#38bdf8', '#10b981', '#f59e0b', '#f43f5e', '#a78bfa'];
  for (let i = 0; i < 45; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.background = colors[i % colors.length];
    piece.style.animationDuration = `${2.2 + Math.random() * 1.8}s`;
    piece.style.animationDelay = `${Math.random() * 0.4}s`;
    container.appendChild(piece);
  }
  setTimeout(() => { container.innerHTML = ''; }, 4500);
}

window.addEventListener('DOMContentLoaded', () => {
  renderGroupQuiz('step1-quiz-container', STEP1_QUIZ_ITEMS, state.step1.quizSolved, 'answerStep1Quiz');
  renderGroupQuiz('step2-prop-quiz-container', STEP2_PROP_ITEMS, state.step2.propSolved, 'answerStep2PropQuiz');
  renderGroupQuiz('step2-rec-quiz-container', STEP2_REC_ITEMS, state.step2.recSolved, 'answerStep2RecQuiz');
  renderGroupQuiz('step3-struct-quiz-container', STEP3_STRUCT_ITEMS, state.step3.structSolved, 'answerStep3StructQuiz');
  renderGroupQuiz('step3-key-quiz-container', STEP3_KEY_ITEMS, state.step3.keySolved, 'answerStep3KeyQuiz');
  renderStep4Kitchen();
});
