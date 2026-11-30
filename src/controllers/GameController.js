import { Board } from '../models/Board.js';
import { Stack } from '../dsa/Stack.js';
import { RevealCommand, FlagCommand } from '../patterns/Command.js';
import { BeginnerStrategy } from '../patterns/DifficultyStrategy.js';

export class GameController {
    constructor(strategy = new BeginnerStrategy()) {
        this.strategy = strategy;
        this.board = null;
        this.view = null; // Sẽ được gắn vào ở Chặng 5 (GUI)

        // Hai cấu trúc dữ liệu Stack phục vụ Undo và Redo
        this.undoStack = new Stack();
        this.redoStack = new Stack();

        this.status = 'PLAYING'; // 'PLAYING' | 'WON' | 'LOST'
        this.timerInterval = null;
        this.timeElapsed = 0;

        this.initGame();
    }

    // Gắn giao diện (View) vào Controller
    setView(view) {
        this.view = view;
        this.notifyView();
    }

    // Đổi độ khó (Áp dụng Strategy Pattern)
    setDifficulty(newStrategy) {
        this.strategy = newStrategy;
        this.initGame();
    }

    // Khởi tạo hoặc Reset ván chơi mới
    initGame() {
        this.stopTimer();
        this.timeElapsed = 0;
        this.status = 'PLAYING';

        const config = this.strategy.getConfig();
        this.board = new Board(config.rows, config.cols, config.mines);

        this.undoStack.clear();
        this.redoStack.clear();

        this.notifyView();
    }

    // Xử lý khi người chơi Click Chuột Trái vào ô (row, col)
    handleLeftClick(row, col) {
        if (this.status !== 'PLAYING') return;

        // Bắt đầu đếm giờ từ cú click đầu tiên
        if (!this.board.minesPlaced && !this.timerInterval) {
            this.startTimer();
        }

        const command = new RevealCommand(this.board, row, col);
        const executed = command.execute();

        if (executed) {
            this.undoStack.push(command);
            this.redoStack.clear(); // Đi nước mới thì xóa lịch sử Redo cũ

            if (command.hitMine) {
                this.status = 'LOST';
                this.stopTimer();
            } else if (this.board.checkWin()) {
                this.status = 'WON';
                this.stopTimer();
            }

            this.notifyView();
        }
    }

    // Xử lý khi người chơi Click Chuột Phải (Cắm/Gỡ cờ) vào ô (row, col)
    handleRightClick(row, col) {
        if (this.status !== 'PLAYING') return;

        const command = new FlagCommand(this.board, row, col);
        const executed = command.execute();

        if (executed) {
            this.undoStack.push(command);
            this.redoStack.clear();
            this.notifyView();
        }
    }

    // Tính năng UNDO (Bắt buộc trong đề bài)
    undo() {
        // Không cho Undo khi Stack rỗng hoặc khi đã Thắng
        if (this.undoStack.isEmpty() || this.status === 'WON') return;

        const lastCommand = this.undoStack.pop();
        lastCommand.undo();
        this.redoStack.push(lastCommand);

        // Nếu vừa Undo bước đạp mìn -> Cứu sống người chơi, cho chơi tiếp!
        if (this.status === 'LOST') {
            this.status = 'PLAYING';
            this.startTimer();
        }

        this.notifyView();
    }

    // Tính năng REDO (Extra Feature #1: +2đ Bonus)
    redo() {
        if (this.redoStack.isEmpty() || this.status !== 'PLAYING') return;

        const nextCommand = this.redoStack.pop();
        nextCommand.execute();
        this.undoStack.push(nextCommand);

        if (nextCommand.hitMine) {
            this.status = 'LOST';
            this.stopTimer();
        } else if (this.board.checkWin()) {
            this.status = 'WON';
            this.stopTimer();
        }

        this.notifyView();
    }

    // Tính năng GỢI Ý - HINT (Extra Feature #2: +2đ Bonus)
    useHint() {
        if (this.status !== 'PLAYING') return;

        // Nếu chưa mở ô nào, tự động mở ô chính giữa bàn cờ
        if (!this.board.minesPlaced) {
            const midR = Math.floor(this.board.rows / 2);
            const midC = Math.floor(this.board.cols / 2);
            this.handleLeftClick(midR, midC);
            return;
        }

        // Tìm một ô an toàn (không có mìn, chưa mở, chưa cắm cờ)
        for (let r = 0; r < this.board.rows; r++) {
            for (let c = 0; c < this.board.cols; c++) {
                const cell = this.board.grid[r][c];
                if (!cell.isMine && !cell.isRevealed && !cell.isFlagged) {
                    this.handleLeftClick(r, c);
                    return;
                }
            }
        }
    }

    // Đếm số mìn còn lại = Tổng số mìn - Số cờ đã cắm
    getRemainingMines() {
        let flags = 0;
        for (let r = 0; r < this.board.rows; r++) {
            for (let c = 0; c < this.board.cols; c++) {
                if (this.board.grid[r][c].isFlagged) flags++;
            }
        }
        return this.board.totalMines - flags;
    }

    startTimer() {
        if (this.timerInterval) return;
        this.timerInterval = setInterval(() => {
            this.timeElapsed++;
            if (this.view) {
                this.view.updateTimer(this.timeElapsed);
            }
        }, 1000);
    }

    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }

    // Báo cho Giao diện (View) vẽ lại bàn cờ
    notifyView() {
        if (this.view) {
            this.view.render();
        }
    }
}