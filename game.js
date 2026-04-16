// SET 训练游戏 - 27 张牌模式

// 属性定义
const SHAPES = ['diamond', 'oval', 'squiggle'];
const NUMBERS = [1, 2, 3];
const FILLS = ['solid', 'striped', 'empty'];
const COLOR = '#e74c3c'; // 固定颜色

// 游戏状态
let state = {
  deck: [],           // 所有 27 张牌
  board: [],          // 当前桌面上的牌（索引）
  selected: [],       // 选中的牌索引
  foundSets: 0,       // 已找到的 SET 数
  totalSets: 0,       // 总 SET 数
  startTime: null,    // 开始时间
  timerInterval: null,// 计时器
  hintsUsed: 0        // 使用提示次数
};

// 生成所有 27 张牌
function generateDeck() {
  const deck = [];
  for (const shape of SHAPES) {
    for (const number of NUMBERS) {
      for (const fill of FILLS) {
        deck.push({ shape, number, fill, color: COLOR });
      }
    }
  }
  return deck;
}

// 计算第三张牌
function calculateThird(card1, card2) {
  const third = { color: COLOR };

  // 形状
  if (card1.shape === card2.shape) {
    third.shape = card1.shape;
  } else {
    third.shape = SHAPES.find(s => s !== card1.shape && s !== card2.shape);
  }

  // 数量
  if (card1.number === card2.number) {
    third.number = card1.number;
  } else {
    third.number = NUMBERS.find(n => n !== card1.number && n !== card2.number);
  }

  // 填充
  if (card1.fill === card2.fill) {
    third.fill = card1.fill;
  } else {
    third.fill = FILLS.find(f => f !== card1.fill && f !== card2.fill);
  }

  return third;
}

// 检查是否是 SET
function isSet(card1, card2, card3) {
  const attrs = ['shape', 'number', 'fill'];
  return attrs.every(attr => {
    const values = [card1[attr], card2[attr], card3[attr]];
    const unique = new Set(values);
    return unique.size === 1 || unique.size === 3;
  });
}

// 在桌面上找牌的索引
function findCardOnBoard(card) {
  return state.board.findIndex(idx => {
    const boardCard = state.deck[idx];
    return boardCard.shape === card.shape &&
           boardCard.number === card.number &&
           boardCard.fill === card.fill;
  });
}

// 找到一个 SET（用于提示）
function findAnySet() {
  for (let i = 0; i < state.board.length; i++) {
    for (let j = i + 1; j < state.board.length; j++) {
      const card1 = state.deck[state.board[i]];
      const card2 = state.deck[state.board[j]];
      const third = calculateThird(card1, card2);
      const k = findCardOnBoard(third);
      if (k !== -1 && k !== i && k !== j) {
        return [i, j, k];
      }
    }
  }
  return null;
}

// 计算桌面上有多少 SET
function countSets() {
  let count = 0;
  for (let i = 0; i < state.board.length; i++) {
    for (let j = i + 1; j < state.board.length; j++) {
      const card1 = state.deck[state.board[i]];
      const card2 = state.deck[state.board[j]];
      const third = calculateThird(card1, card2);
      const k = findCardOnBoard(third);
      if (k !== -1 && k !== j) {
        count++;
      }
    }
  }
  return count / 3; // 每个 SET 被计算 3 次
}

// SVG 模板
function createSVGDefs() {
  return `
    <svg width="0" height="0" style="position:absolute">
      <defs>
        <pattern id="striped" patternUnits="userSpaceOnUse" width="4" height="4">
          <rect width="4" height="4" fill="transparent"/>
          <line x1="0" y1="0" x2="0" y2="4" stroke="${COLOR}" stroke-width="2"/>
        </pattern>
      </defs>
    </svg>
  `;
}

// 渲染单张牌
function renderCard(card, index) {
  const shapeSVG = getShapeSVG(card.shape, card.fill, card.number);

  return `
    <div class="card" data-index="${index}">
      <div class="shapes-container">
        ${shapeSVG}
      </div>
    </div>
  `;
}

// 获取形状 SVG
function getShapeSVG(shape, fill, number) {
  const fillClass = `fill-${fill}`;
  const shapes = [];

  for (let i = 0; i < number; i++) {
    let svg;
    if (shape === 'diamond') {
      svg = `<svg viewBox="0 0 40 60" class="shape">
        <polygon points="20,5 35,30 20,55 5,30" class="${fillClass}"/>
      </svg>`;
    } else if (shape === 'oval') {
      svg = `<svg viewBox="0 0 40 60" class="shape">
        <rect x="8" y="5" width="24" height="50" rx="12" class="${fillClass}"/>
      </svg>`;
    } else { // squiggle
      svg = `<svg viewBox="0 0 40 60" class="shape">
        <path d="M10,10 Q30,10 30,25 Q30,40 20,40 Q10,40 10,55 Q10,60 30,55 Q35,50 30,35 Q25,20 20,20 Q15,20 10,10 Z" class="${fillClass}"/>
      </svg>`;
    }
    shapes.push(svg);
  }

  return shapes.join('');
}

// 渲染整个棋盘
function renderBoard() {
  const boardEl = document.getElementById('board');
  boardEl.innerHTML = createSVGDefs() +
    state.board.map((deckIdx, boardIdx) =>
      renderCard(state.deck[deckIdx], boardIdx)
    ).join('');

  // 绑定点击事件
  document.querySelectorAll('.card').forEach(card => {
    card.addEventListener('click', () => handleCardClick(card));
  });
}

// 处理卡牌点击
function handleCardClick(cardEl) {
  const index = parseInt(cardEl.dataset.index);

  if (cardEl.classList.contains('found')) return;

  // 切换选中状态
  if (state.selected.includes(index)) {
    state.selected = state.selected.filter(i => i !== index);
    cardEl.classList.remove('selected');
  } else {
    state.selected.push(index);
    cardEl.classList.add('selected');
  }

  // 选了 3 张牌，检查是否是 SET
  if (state.selected.length === 3) {
    checkSet();
  }
}

// 检查选中的 3 张牌是否是 SET
function checkSet() {
  const [i, j, k] = state.selected;
  const card1 = state.deck[state.board[i]];
  const card2 = state.deck[state.board[j]];
  const card3 = state.deck[state.board[k]];

  if (isSet(card1, card2, card3)) {
    // 找到 SET！
    showMessage('找到 SET！', 'success');
    state.foundSets++;
    updateStats();

    // 标记已找到
    state.selected.forEach(idx => {
      document.querySelector(`.card[data-index="${idx}"]`).classList.add('found');
    });

    // 清除选中
    clearSelection();

    // 检查是否完成
    setTimeout(() => {
      if (state.foundSets >= state.totalSets) {
        showWinScreen();
      }
    }, 500);

  } else {
    // 不是 SET
    showMessage('不是 SET，再试试', 'error');
    setTimeout(clearSelection, 800);
  }
}

// 清除选中状态
function clearSelection() {
  state.selected = [];
  document.querySelectorAll('.card.selected').forEach(card => {
    card.classList.remove('selected');
  });
  hideMessage();
}

// 显示消息
function showMessage(text, type) {
  const msgEl = document.getElementById('message');
  msgEl.textContent = text;
  msgEl.className = `message ${type}`;
}

// 隐藏消息
function hideMessage() {
  const msgEl = document.getElementById('message');
  msgEl.className = 'message hidden';
}

// 更新统计
function updateStats() {
  document.getElementById('found-count').textContent = state.foundSets;
  document.getElementById('total-sets').textContent = state.totalSets;
  document.getElementById('hints-used').textContent = state.hintsUsed;
}

// 开始计时
function startTimer() {
  state.startTime = Date.now();
  state.timerInterval = setInterval(updateTimer, 1000);
}

// 更新计时器
function updateTimer() {
  const elapsed = Math.floor((Date.now() - state.startTime) / 1000);
  const minutes = Math.floor(elapsed / 60).toString().padStart(2, '0');
  const seconds = (elapsed % 60).toString().padStart(2, '0');
  document.getElementById('timer').textContent = `${minutes}:${seconds}`;
}

// 停止计时
function stopTimer() {
  if (state.timerInterval) {
    clearInterval(state.timerInterval);
  }
}

// 提示功能
function showHint() {
  const set = findAnySet();
  if (!set) {
    showMessage('没有找到 SET', 'error');
    return;
  }

  state.hintsUsed++;
  updateStats();

  // 清除之前的选中
  clearSelection();

  // 高亮两张牌
  const [i, j] = set;
  document.querySelector(`.card[data-index="${i}"]`).classList.add('hint');
  document.querySelector(`.card[data-index="${j}"]`).classList.add('hint');

  // 3 秒后移除高亮
  setTimeout(() => {
    document.querySelectorAll('.card.hint').forEach(card => {
      card.classList.remove('hint');
    });
  }, 3000);

  showMessage('提示：找这两张牌的第三张', 'success');
}

// 显示胜利画面
function showWinScreen() {
  stopTimer();

  const elapsed = Math.floor((Date.now() - state.startTime) / 1000);
  const minutes = Math.floor(elapsed / 60);
  const seconds = elapsed % 60;

  const overlay = document.createElement('div');
  overlay.className = 'win-overlay';
  overlay.innerHTML = `
    <div class="win-content">
      <h2>🎉 恭喜完成！</h2>
      <p>你找到了所有 SET</p>
      <div class="time">${minutes}分${seconds}秒</div>
      <p>使用提示：${state.hintsUsed} 次</p>
      <button class="btn" onclick="location.reload()">再玩一次</button>
    </div>
  `;
  document.body.appendChild(overlay);
}

// 初始化游戏
function initGame() {
  // 生成牌组
  state.deck = generateDeck();

  // 洗牌并取前 9 张
  const shuffled = [...Array(27).keys()].sort(() => Math.random() - 0.5);
  state.board = shuffled.slice(0, 9);

  // 计算 SET 数量
  state.totalSets = countSets();

  // 重置状态
  state.selected = [];
  state.foundSets = 0;
  state.hintsUsed = 0;

  // 渲染
  renderBoard();
  updateStats();

  // 开始计时
  startTimer();

  // 绑定按钮
  document.getElementById('hint-btn').addEventListener('click', showHint);
  document.getElementById('restart-btn').addEventListener('click', () => {
    stopTimer();
    initGame();
  });
}

// 启动游戏
document.addEventListener('DOMContentLoaded', initGame);
