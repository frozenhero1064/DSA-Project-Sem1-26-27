// Lớp cha trừu tượng (Base Command) cho mọi hành động trong game
export class Command {
    execute() {
        throw new Error("Method execute() must be implemented");
    }

    undo() {
        throw new Error("Method undo() must be implemented");
    }
}

// 1. Lệnh Mở Ô (Click chuột trái)
export class RevealCommand extends Command {
    constructor(board, row, col) {
        super();
        this.board = board;
        this.row = row;
        this.col = col;
        this.revealedCells = []; // Lưu danh sách các ô đã mở trong lượt này
        this.hitMine = false;    // Đánh dấu xem lượt này có đạp trúng mìn không
    }

    execute() {
        // Nếu chạy lần đầu tiên -> Gọi thuật toán BFS trên Board
        if (this.revealedCells.length === 0) {
            this.revealedCells = this.board.revealBFS(this.row, this.col);
        } else {
            // Nếu gọi lại từ tính năng Redo -> Mở lại đúng các ô đã lưu
            for (const cell of this.revealedCells) {
                cell.isRevealed = true;
            }
        }

        // Nếu không có ô nào được mở (ví dụ click vào ô đã mở rồi hoặc ô đang cắm cờ)
        if (this.revealedCells.length === 0) {
            return false;
        }

        // Kiểm tra xem trong các ô vừa mở có quả mìn nào không
        this.hitMine = this.revealedCells.some(cell => cell.isMine);
        return true;
    }

    undo() {
        // Hoàn tác: Úp tất cả các ô vừa mở trong lượt này lại
        for (const cell of this.revealedCells) {
            cell.isRevealed = false;
        }
    }
}

// 2. Lệnh Cắm / Gỡ Cờ (Click chuột phải)
export class FlagCommand extends Command {
    constructor(board, row, col) {
        super();
        this.board = board;
        this.row = row;
        this.col = col;
        this.targetCell = this.board.grid[row][col];
    }

    execute() {
        if (!this.board.isValidCoordinate(this.row, this.col)) return false;
        // toggleFlag() trả về true nếu cắm/gỡ cờ thành công, false nếu ô đã mở
        return this.targetCell.toggleFlag();
    }

    undo() {
        // Hoàn tác cắm cờ đơn giản là đảo ngược lại trạng thái cờ một lần nữa
        this.targetCell.toggleFlag();
    }
}