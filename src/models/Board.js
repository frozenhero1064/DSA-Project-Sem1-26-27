import {Cell} from './Cell.js';
import {Queue} from '../dsa/Queue.js';

export class Board {
	constructor(rows, cols, totalMines) {
		this.rows = rows;
		this.cols = cols;
		this.totalMines = totalMines;
		this.grid = [];
		this.minesPlaced = false;

		this.initBoard();
	}

	initBoard() {
		this.grid = [];
		this.minesPlaced = false;
		for (let r = 0; r < this.rows; r++) {
			const rowArr = [];
			for (let c = 0; c < this.cols; c++) {
				rowArr.push(new Cell(r,c));
			}
			this.grid.push(rowArr);
		}
	}


	isValidCoordinate(r, c) {
		return r >= 0 && r < this.rows && c >= 0 && c < this.cols;
	}


	getNeighbors(row, col) {
		const neighbors = [];
		for (let dr = -1; dr <= 1; dr++) {
			for (let dc = -1; dc <= 1; dc++) {
				if (dr == 0 && dc == 0) {continue;}

				const nr = row + dr;
				const nc = col + dc;

				if (this.isValidCoordinate(nr, nc)) {neighbors.push(this.grid[nr][nc]);}
			}
		}

		return neighbors;
	}


	placeMines(safeRow, safeCol) {
        let placed = 0;
        while (placed < this.totalMines) {
            const r = Math.floor(Math.random() * this.rows);
            const c = Math.floor(Math.random() * this.cols);

            if (!this.grid[r][c].isMine && !(r === safeRow && c === safeCol)) {
                this.grid[r][c].isMine = true;
                placed++;

                const neighbors = this.getNeighbors(r, c);
                for (const neighbor of neighbors) {
                    neighbor.neighborMines++;
                }
            }
        }
        this.minesPlaced = true;
    }


    revealBFS(startRow, startCol) {
        const revealedCells = []; 
        if (!this.isValidCoordinate(startRow, startCol)) return revealedCells;
        
        if (!this.minesPlaced) {
            this.placeMines(startRow, startCol);
        }
        const startCell = this.grid[startRow][startCol];

        if (startCell.isRevealed || startCell.isFlagged) {
            return revealedCells;
        }

        if (startCell.isMine) {
            startCell.isRevealed = true;
            revealedCells.push(startCell);
            return revealedCells;
        }

        const queue = new Queue();
        startCell.isRevealed = true;
        revealedCells.push(startCell);
        queue.enqueue(startCell);
        while (!queue.isEmpty()) {
            const currentCell = queue.dequeue();

            if (currentCell.neighborMines === 0) {
                const neighbors = this.getNeighbors(currentCell.row, currentCell.col);
                for (const neighbor of neighbors) {

                    if (!neighbor.isRevealed && !neighbor.isFlagged && !neighbor.isMine) {
                        neighbor.isRevealed = true;
                        revealedCells.push(neighbor);
                        queue.enqueue(neighbor);
                    }
                }
            }
        }
        return revealedCells;
    }


    checkWin() {
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                const cell = this.grid[r][c];
                if (!cell.isMine && !cell.isRevealed) {
                    return false;
                }
            }
        }
        return true;
    }
}