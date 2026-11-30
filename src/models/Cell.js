export class Cell {
	constructor(row, col) {
		this.row = row;
		this.col = col;
		this.isMine = false;
		this.isRevealed = false;
		this.isFlagged = false;
		this.neighborMines = 0;
	}

	//Change flagged/unflagged
	toggleFlag(){
		if (!this.isRevealed) {
			this.isFlagged = !this.isFlagged;
			return true;
		}
		return false;
	}

	//Reset
	reset() {
		this.isMine = false;
		this.isRevealed = false;
		this.isFlagged = false;
		this.neighborMines = 0;
	}
}