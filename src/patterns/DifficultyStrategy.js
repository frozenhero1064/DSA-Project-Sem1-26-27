// Lớp cơ sở cho Chiến lược Độ khó (Strategy Pattern)
export class DifficultyStrategy {
    getConfig() {
        throw new Error("Method getConfig() must be implemented");
    }
}

// Độ khó Dễ: 9x9, 10 quả mìn
export class BeginnerStrategy extends DifficultyStrategy {
    getConfig() {
        return { name: 'Beginner', rows: 9, cols: 9, mines: 10 };
    }
}

// Độ khó Trung bình: 16x16, 40 quả mìn
export class IntermediateStrategy extends DifficultyStrategy {
    getConfig() {
        return { name: 'Intermediate', rows: 16, cols: 16, mines: 40 };
    }
}

// Độ khó Khó: 16x30, 99 quả mìn
export class ExpertStrategy extends DifficultyStrategy {
    getConfig() {
        return { name: 'Expert', rows: 16, cols: 30, mines: 99 };
    }
}