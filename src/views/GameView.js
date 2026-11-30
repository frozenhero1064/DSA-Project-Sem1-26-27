import {
    BeginnerStrategy,
    IntermediateStrategy,
    ExpertStrategy
} from '../patterns/DifficultyStrategy.js';

export class GameView {
    constructor(controller, containerId = 'game-container') {
        this.controller = controller;
        this.container = document.getElementById(containerId);
        this.initLayout();
        this.controller.setView(this);
    }

    // Khởi tạo khung HTML cho toàn bộ giao diện Game
    initLayout() {
        this.container.innerHTML = `
            <div class="controls-bar">
                <button id="btn-beginner" class="diff-btn">Beginner (9x9)</button>
                <button id="btn-intermediate" class="diff-btn">Intermediate (16x16)</button>
                <button id="btn-expert" class="diff-btn">Expert (16x30)</button>
            </div>

            <div class="status-bar">
                <div class="stat-box">💣 <span id="mine-count">0</span></div>
                <button id="btn-reset" class="face-btn" title="New Game">🙂</button>
                <div class="stat-box">⏱️ <span id="timer-val">0</span>s</div>
            </div>

            <div class="dsa-bar">
                <button id="btn-undo" class="action-btn">↩️ Undo (Stack: 0)</button>
                <button id="btn-redo" class="action-btn">↪️ Redo (Stack: 0)</button>
                <button id="btn-hint" class="action-btn hint-btn">💡 Hint</button>
            </div>

            <div id="status-message" class="status-msg"></div>

            <div id="board-grid" class="board-grid"></div>
        `;

        // Gắn sự kiện cho các nút Độ khó (Strategy Pattern)
        document.getElementById('btn-beginner').addEventListener('click', () => {
            this.controller.setDifficulty(new BeginnerStrategy());
        });
        document.getElementById('btn-intermediate').addEventListener('click', () => {
            this.controller.setDifficulty(new IntermediateStrategy());
        });
        document.getElementById('btn-expert').addEventListener('click', () => {
            this.controller.setDifficulty(new ExpertStrategy());
        });

        // Gắn sự kiện cho nút Reset, Undo, Redo, Hint
        document.getElementById('btn-reset').addEventListener('click', () => {
            this.controller.initGame();
        });
        document.getElementById('btn-undo').addEventListener('click', () => {
            this.controller.undo();
        });
        document.getElementById('btn-redo').addEventListener('click', () => {
            this.controller.redo();
        });
        document.getElementById('btn-hint').addEventListener('click', () => {
            this.controller.useHint();
        });
    }

    // Cập nhật riêng đồng hồ mỗi giây
    updateTimer(seconds) {
        const timerEl = document.getElementById('timer-val');
        if (timerEl) timerEl.textContent = seconds;
    }

    // Vẽ lại bàn cờ và trạng thái mỗi khi có nước đi mới hoặc Undo/Redo
    render() {
        const board = this.controller.board;
        if (!board) return;

        // 1. Cập nhật số mìn còn lại và đồng hồ
        document.getElementById('mine-count').textContent = this.controller.getRemainingMines();
        document.getElementById('timer-val').textContent = this.controller.timeElapsed;

        // 2. Cập nhật biểu cảm mặt cười và thông báo Thắng / Thua
        const faceBtn = document.getElementById('btn-reset');
        const msgEl = document.getElementById('status-message');

        if (this.controller.status === 'WON') {
            faceBtn.textContent = '😎';
            msgEl.textContent = '🎉 Chúc mừng! Bạn đã thắng ván này!';
            msgEl.className = 'status-msg win';
        } else if (this.controller.status === 'LOST') {
            faceBtn.textContent = '😵';
            msgEl.textContent = '💥 Bạn đã đạp mìn! Bấm "Undo" để cứu mạng và chơi tiếp!';
            msgEl.className = 'status-msg lose';
        } else {
            faceBtn.textContent = '🙂';
            msgEl.textContent = '';
            msgEl.className = 'status-msg';
        }

        // 3. Cập nhật trạng thái nút Undo / Redo kèm kích thước Stack
        const undoBtn = document.getElementById('btn-undo');
        const redoBtn = document.getElementById('btn-redo');

        undoBtn.textContent = `↩️ Undo (Stack: ${this.controller.undoStack.size()})`;
        undoBtn.disabled = this.controller.undoStack.isEmpty() || this.controller.status === 'WON';

        redoBtn.textContent = `↪️ Redo (Stack: ${this.controller.redoStack.size()})`;
        redoBtn.disabled = this.controller.redoStack.isEmpty() || this.controller.status !== 'PLAYING';

        // 4. Vẽ lưới ô vuông (Grid)
        const gridEl = document.getElementById('board-grid');
        gridEl.innerHTML = '';
        gridEl.style.gridTemplateColumns = `repeat(${board.cols}, 34px)`;

        for (let r = 0; r < board.rows; r++) {
            for (let c = 0; c < board.cols; c++) {
                const cell = board.grid[r][c];
                const cellDiv = document.createElement('div');
                cellDiv.classList.add('cell');

                if (cell.isRevealed) {
                    cellDiv.classList.add('revealed');
                    if (cell.isMine) {
                        cellDiv.classList.add('mine');
                        cellDiv.textContent = '💣';
                    } else if (cell.neighborMines > 0) {
                        cellDiv.textContent = cell.neighborMines;
                        cellDiv.classList.add(`num-${cell.neighborMines}`);
                    }
                } else if (cell.isFlagged) {
                    cellDiv.classList.add('flagged');
                    cellDiv.textContent = '🚩';
                }

                // Sự kiện Click chuột trái: Mở ô
                cellDiv.addEventListener('click', () => {
                    this.controller.handleLeftClick(r, c);
                });

                // Sự kiện Click chuột phải: Cắm / Gỡ cờ
                cellDiv.addEventListener('contextmenu', (e) => {
                    e.preventDefault(); // Chặn menu chuột phải của trình duyệt
                    this.controller.handleRightClick(r, c);
                });

                gridEl.appendChild(cellDiv);
            }
        }
    }
}