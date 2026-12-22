// 9種類のブルース・マスターデータ
const BLUES_CATALOG = [
  { style: 'デルタ', artist: 'ロバート・ジョンソン', song: 'Cross Road Blues', searchTerm: 'Robert Johnson Cross Road Blues', description: 'ミシシッピ・デルタ発祥の原点。アコースティックギター1本と魂の叫びが交差する、悪魔に魂を売った伝説の男の代表曲。' },
  { style: 'ラグタイム', artist: 'ブラインド・ブレイク', song: 'West Coast Blues', searchTerm: 'Blind Blake West Coast Blues', description: 'ピアノのラグタイムをギターで再現した軽快な指弾きスタイル。複雑かつ陽気なリズムが心地よい戦前ブルースの粋。' },
  { style: 'テキサス', artist: 'ライトニン・ホプキンス', song: 'Mojo Hand', searchTerm: 'Lightnin Hopkins Mojo Hand', description: '広大なテキサスが生んだ自由奔放な語り部。感情の赴くままに伸び縮みする小節と、鋭く乾いたギターの音色が魅力。' },
  { style: 'シカゴ', artist: 'マディ・ウォーターズ', song: 'Got My Mojo Working', searchTerm: 'Muddy Waters Got My Mojo Working', description: '北部シカゴへ渡り、エレキギターとバンド編成で進化した都会派ブルース。ロックンロール誕生の直接のルーツ。' },
  { style: 'ジャンプ', artist: 'ルイ・ジョーダン', song: 'Five Guys Named Moe', searchTerm: 'Louis Jordan Five Guys Named Moe', description: 'ホーンセクションを従え、スウィングとユーモアで踊らせるアップテンポなスタイル。R&Bの先駆けとなった祝祭の音楽。' },
  { style: 'モダン', artist: 'T・ボーン・ウォーカー', song: 'Stormy Monday', searchTerm: 'T-Bone Walker Call It Stormy Monday', description: 'エレキギターの単音ソロを確立した洗練の都会派。ジャズのコード進行を取り入れた、夜に似合う大人のスローブルース。' },
  { style: 'ザディコ', artist: 'クリフトン・シェニエ', song: 'Boppin The Rock', searchTerm: 'Clifton Chenier Boppin The Rock', description: 'ルイジアナ州クレオール文化が生んだダンス音楽。アコーディオンと洗濯板（ラブボード）がうねる熱狂のグルーヴ。' },
  { style: 'ジャパニーズ', artist: '憂歌団', song: '嫌んなった', searchTerm: '憂歌団 嫌んなった', description: '大阪発、日本ブルース界の至宝。木村充揮の唯一無二の「天使のダミ声」と内田勘太郎のボトルネックが庶民の哀愁を歌う。' },
  { style: '演歌ブルース', artist: 'ダウン・タウン・ブギウギ・バンド', song: '一番星ブルース', searchTerm: 'ダウン・タウン・ブギウギ・バンド 一番星ブルース', description: '昭和の夜霧と男泣きが滲む日本独自の進化系。映画「トラック野郎」主題歌としても愛される、哀愁と人情のブルース歌謡。' }
];

const buttonGrid = document.getElementById('buttonGrid');
const shuffleBtn = document.getElementById('shuffleBtn');
const placeholder = document.getElementById('placeholder');
const trackCard = document.getElementById('trackCard');
const vinylDisc = document.getElementById('vinylDisc');
const artwork = document.getElementById('artwork');
const genreBadge = document.getElementById('genreBadge');
const trackName = document.getElementById('trackName');
const artistName = document.getElementById('artistName');
const genreDesc = document.getElementById('genreDesc');
const audioPlayer = document.getElementById('audioPlayer');
const errorMsg = document.getElementById('errorMsg');
const helloBtn = document.getElementById('helloBtn');
const byeBtn = document.getElementById('byeBtn');
const powerArea = document.querySelector('.power-area');
const powerReturnBtn = document.getElementById('powerReturnBtn');
const offSound = document.getElementById('offSound');

let currentIndex = -1;
const buttonElements = [];
let ambienceEnabled = false;
let ambienceContext;
let ambienceSource;
let musicBufferPromise;
let ambienceRequestId = 0;

function updatePowerReturnButton() {
  const isMobile = window.matchMedia('(max-width: 650px)').matches;
  const scrolledPastSwitches = powerArea.getBoundingClientRect().bottom < 0;
  powerReturnBtn.classList.toggle('hidden', !isMobile || !scrolledPastSwitches);
}

window.addEventListener('scroll', updatePowerReturnButton, { passive: true });
window.addEventListener('resize', updatePowerReturnButton);
powerReturnBtn.addEventListener('click', () => {
  const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  powerArea.scrollIntoView({ behavior, block: 'center' });
});
updatePowerReturnButton();

helloBtn.addEventListener('click', () => {
  ambienceEnabled = true;
  setPowerState(true);
  setMusicControlsDimmed(false);
  offSound.pause();
  offSound.currentTime = 0;
  audioPlayer.pause();
  if (ambienceContext) {
    ambienceContext.resume().catch(err => console.error('音声を開始できませんでした:', err));
  }
  startAmbience();
});

byeBtn.addEventListener('click', () => {
  ambienceEnabled = false;
  stopAmbience();
  audioPlayer.pause();
  offSound.currentTime = 0;
  offSound.play().catch(err => {
    setPowerState(false);
    setMusicControlsDimmed(true);
    console.error('オフ音声を再生できませんでした:', err);
  });
});

offSound.addEventListener('ended', () => {
  setPowerState(false);
  setMusicControlsDimmed(true);
});

// 9個の自販機ボタンを生成
BLUES_CATALOG.forEach((item, index) => {
  const btn = document.createElement('button');
  const artistLabel = item.artist === 'ダウン・タウン・ブギウギ・バンド'
    ? 'ダウン・タウン<br>ブギウギ・バンド'
    : item.artist;
  const artistClass = item.artist === 'ダウン・タウン・ブギウギ・バンド'
    ? 'artist-hint artist-hint-multiline'
    : 'artist-hint';
  const clickPrompt = index === 0
    ? '<span class="click-prompt" aria-hidden="true">click!!</span>'
    : '';
  btn.type = 'button';
  btn.className = 'blues-btn';
  btn.innerHTML = `
    ${clickPrompt}
    <div class="btn-text">
      <div class="btn-heading">
        <span class="style-name">${item.style}</span>
        <span class="status-lamp">PUSH</span>
      </div>
      <span class="${artistClass}">${artistLabel}</span>
    </div>
  `;
  btn.addEventListener('click', () => selectBlues(index));
  buttonGrid.appendChild(btn);
  buttonElements.push(btn);
});

// おまかせディグ（全曲シャッフル）ボタンのイベント
shuffleBtn.addEventListener('click', () => {
  let randomIndex;
  do {
    randomIndex = Math.floor(Math.random() * BLUES_CATALOG.length);
  } while (randomIndex === currentIndex && BLUES_CATALOG.length > 1);
  selectBlues(randomIndex);
});

// オーディオの再生・一時停止に合わせてレコード回転を制御
audioPlayer.addEventListener('play', () => {
  vinylDisc.classList.add('spinning');
});
audioPlayer.addEventListener('pause', () => {
  vinylDisc.classList.remove('spinning');
});
audioPlayer.addEventListener('ended', () => {
  vinylDisc.classList.remove('spinning');
  if (ambienceEnabled) {
    startAmbience();
  }
});

// ボタン押下時の処理（iTunes Search API呼び出し）
async function selectBlues(index) {
  stopAmbience();
  audioPlayer.pause();
  currentIndex = index;
  const item = BLUES_CATALOG[index];
  const clickedBtn = buttonElements[index];

  // ボタンのランプ状態切り替え
  buttonElements.forEach(b => {
    b.classList.remove('active');
    b.querySelector('.status-lamp').textContent = 'PUSH';
  });
  clickedBtn.classList.add('active');
  clickedBtn.querySelector('.status-lamp').textContent = 'PLAYING';

  // 表示エリア切り替え＆一旦回転ストップ
  placeholder.classList.add('hidden');
  trackCard.classList.remove('hidden');
  errorMsg.classList.add('hidden');
  vinylDisc.classList.remove('spinning');

  // カタログの基本情報を即座に反映
  genreBadge.textContent = `${item.style} BLUES`;
  trackName.textContent = item.song;
  artistName.textContent = item.artist;
  genreDesc.textContent = item.description;
  
  // 仮のレコード画像
  artwork.src = 'data:image/svg+xml;utf8,<svg xmlns="http://w3.org" width="100" height="100"><rect width="100" height="100" fill="%23e09f3e"/><text x="50" y="55" font-size="14" text-anchor="middle" fill="%231a1614" font-family="sans-serif">BLUES</text></svg>';

  try {
    // APIのURLを組み立て
    const apiHost = ['itunes', 'apple', 'com'].join('.');
    const url = `https://${apiHost}/search?term=${encodeURIComponent(item.searchTerm)}&country=JP&media=music&entity=song&limit=5`;

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTPエラー: ${response.status}`);
    }
    const data = await response.json();

    // 試聴URL（previewUrl）が含まれるデータを優先取得
    const track = data.results.find(r => r.previewUrl) || data.results[0];

    if (track && track.previewUrl) {
      // 高解像度ジャケット画像（100x100 を 400x400 に置換）
      artwork.src = track.artworkUrl100.replace('100x100bb', '400x400bb');
      audioPlayer.src = track.previewUrl;
      
      // 再生を実行
      audioPlayer.play().catch(err => {
        console.log('自動再生がブロックされました。プレイヤーの再生ボタンを押してください:', err);
      });
    } else {
      throw new Error('試聴音源が見つかりませんでした。');
    }
  } catch (err) {
    console.error('取得エラー:', err);
    audioPlayer.pause();
    audioPlayer.removeAttribute('src');
    vinylDisc.classList.remove('spinning');
    errorMsg.textContent = '※現在この曲の試聴データを取得できませんでした。別のスタイルをお試しください。';
    errorMsg.classList.remove('hidden');
    startAmbience();
  }
}

function setPowerState(isOn) {
  powerArea.classList.toggle('power-active', isOn);
  buttonGrid.classList.toggle('power-active', isOn);
  helloBtn.classList.toggle('power-active', isOn);
  byeBtn.classList.toggle('power-active', !isOn);
  helloBtn.setAttribute('aria-pressed', String(isOn));
  byeBtn.setAttribute('aria-pressed', String(!isOn));
}

function setMusicControlsDimmed(isDimmed) {
  buttonGrid.classList.toggle('music-buttons-dimmed', isDimmed);
  shuffleBtn.classList.toggle('music-control-dimmed', isDimmed);
}

function stopAmbience() {
  ambienceRequestId += 1;
  if (ambienceSource) {
    ambienceSource.stop();
    ambienceSource.disconnect();
    ambienceSource = undefined;
  }
}

async function startAmbience() {
  if (!ambienceEnabled) {
    return;
  }
  const requestId = ++ambienceRequestId;

  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      throw new Error('このブラウザーはWeb Audioに対応していません。');
    }

    if (!ambienceContext) {
      ambienceContext = new AudioContextClass();
    }
    await ambienceContext.resume();

    if (!musicBufferPromise) {
      musicBufferPromise = fetch('music1.MP3')
        .then(response => {
          if (!response.ok) {
            throw new Error(`music1.MP3を読み込めませんでした: HTTP ${response.status}`);
          }
          return response.arrayBuffer();
        })
        .then(data => ambienceContext.decodeAudioData(data));
    }
    const musicBuffer = await musicBufferPromise;

    if (!ambienceEnabled || requestId !== ambienceRequestId) {
      return;
    }
    if (ambienceSource) {
      ambienceSource.stop();
      ambienceSource.disconnect();
    }
    ambienceSource = ambienceContext.createBufferSource();
    ambienceSource.buffer = musicBuffer;
    ambienceSource.loop = true;
    ambienceSource.connect(ambienceContext.destination);
    ambienceSource.start();
  } catch (err) {
    if (requestId === ambienceRequestId) {
      ambienceEnabled = false;
      musicBufferPromise = undefined;
      console.error('music1.MP3を再生できませんでした:', err);
    }
  }
}
