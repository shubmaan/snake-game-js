const mainGameGround = document.querySelector(".main-game-ground");
const board = document.querySelector(".board");
const scoreID = document.getElementById("score");
const totalScoreID = document.getElementById("total-score");
const startGameBtn = document.querySelector(".startGameBtn");
const gameStartPage = document.querySelector(".gameStartPage");
const gameOverPage = document.querySelector(".gameOverPage");
const resetGameBtn = document.querySelector(".resetGameBtn");
const resultBar = document.querySelector(".resultBar");
const gameOverPageTopHighScoreHighScore = document.querySelector(
    "#gameOverPageTopHighScore-highScore",
);
const finalScore = document.querySelector(".finalScore");
const ifHighscore = document.getElementById("ifHighscore");
const levelID = document.getElementById("level");
const finalResultLevel = document.querySelector(".finalResultLevel");
const minutesID = document.getElementById("minutes");
const secondsID = document.getElementById("seconds");
const youWin = document.querySelector(".youWin");

let widthOfBlock = 25;
let heightOfBlock = 25;

let direction = "right";

let newHighScoreThisGame = false;

let minutes = 0;
let seconds = 0;

let totalScore = 0;
let score = 0;
let highScore = 0;

let level = 1;
const pointsPerLevel = 5;
const baseSpeed = 200;
const speedIncrement = 20;

let numOfCol = Math.floor(mainGameGround.clientWidth / widthOfBlock);
let numOfRow = Math.floor(mainGameGround.clientHeight / heightOfBlock);

const centerBlock = () => {
    let centerRow = Math.floor(numOfRow / 2);
    let centerCol = Math.floor(numOfCol / 2);
    return {
        centerX: centerRow,
        centerY: centerCol,
    };
};

let blocks = {};
let snake = [
    {
        x: centerBlock().centerX,
        y: centerBlock().centerY,
    },
    {
        x: centerBlock().centerX,
        y: centerBlock().centerY - 1,
    },
    {
        x: centerBlock().centerX,
        y: centerBlock().centerY - 2,
    },
];

const getSpeed = () => {
    return Math.max(20, baseSpeed - speedIncrement * (level - 1));
};

const head = () => {
    return {
        x: snake[0].x,
        y: snake[0].y,
    };
};
const tail = () => {
    return {
        x: snake.at(-1).x,
        y: snake.at(-1).y,
    };
};

function displayBlocksFun() {
    const space = document.createDocumentFragment();
    for (let row = 0; row < numOfRow; row++) {
        for (let col = 0; col < numOfCol; col++) {
            let child = document.createElement("div");
            child.classList.add("block");

            space.appendChild(child);

            blocks[`${row}-${col}`] = child;
        }
    }

    mainGameGround.appendChild(space);
}
let intervalIdDisplayTime;

function displayTime() {
    intervalIdDisplayTime = setInterval(() => {
        seconds++;
        if (seconds === 60) {
            seconds = 0;
            secondsID.textContent = "00";
            minutes++;
        }
        if (seconds < 10) {
            secondsID.textContent = `0${seconds}`;
        } else if (seconds > 9) {
            secondsID.textContent = seconds;
        }
        if (minutes < 10) {
            minutesID.textContent = `0${minutes}`;
        } else if (minutes > 9) {
            minutesID.textContent = minutes;
        }
    }, 1000);
}

function directionChecker() {
    function directionCheckerWithArrowKeys() {
        document.addEventListener("keydown", (e) => {
            if (
                (e.key === "ArrowUp" || e.key === "w" || e.key === "W") &&
                direction !== "down"
            ) {
                direction = "up";
            } else if (
                (e.key === "ArrowDown" || e.key === "s" || e.key === "S") &&
                direction !== "up"
            ) {
                direction = "down";
            } else if (
                (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") &&
                direction !== "right"
            ) {
                direction = "left";
            } else if (
                (e.key === "ArrowRight" || e.key === "d" || e.key === "D") &&
                direction !== "left"
            ) {
                direction = "right";
            }
        });
    }
    directionCheckerWithArrowKeys();

    function directionCheckerWithMouse() {
        let prevX;
        let prevY;

        mainGameGround.addEventListener("mousemove", (e) => {
            let currentX = e.clientX;
            let currentY = e.clientY;
            if (prevX === undefined) {
                prevX = currentX;
                prevY = currentY;
                return;
            }

            let dx = currentX - prevX;
            let dy = currentY - prevY;

            if (Math.abs(dx) >= Math.abs(dy) && Math.abs(dx) > 5) {
                if (dx > 0 && direction !== "left") {
                    direction = "right";
                } else if (dx < 0 && direction !== "right") {
                    direction = "left";
                }
            } else if (Math.abs(dx) < Math.abs(dy) && Math.abs(dy) > 5) {
                if (dy > 0 && direction !== "up") {
                    direction = "down";
                } else if (dy < 0 && direction !== "down") {
                    direction = "up";
                }
            }

            prevX = currentX;
            prevY = currentY;
        });
    }

    directionCheckerWithMouse();

    function directionCheckerWithTouch() {
        let prevX;
        let prevY;
        mainGameGround.addEventListener(
            "touchmove",
            (e) => {
                e.preventDefault();
                const touch = e.touches[0];
                let currentX = touch.clientX;
                let currentY = touch.clientY;
                if (prevX === undefined) {
                    prevX = currentX;
                    prevY = currentY;
                    return;
                }

                let dx = currentX - prevX;
                let dy = currentY - prevY;

                if (Math.abs(dx) >= Math.abs(dy)) {
                    if (dx > 0 && direction !== "left") {
                        direction = "right";
                    } else if (dx < 0 && direction !== "right") {
                        direction = "left";
                    }
                } else {
                    if (dy > 0 && direction !== "up") {
                        direction = "down";
                    } else if (dy < 0 && direction !== "down") {
                        direction = "up";
                    }
                }
                prevX = currentX;
                prevY = currentY;
            },
            { passive: false },
        );
    }

    directionCheckerWithTouch();
}

function render() {
    snake.forEach((position) => {
        blocks[`${position.x}-${position.y}`].classList.add("fill");
    });
}

function gameOver() {
    gameOverPage.style.display = "flex";
    resultBar.style.visibility = "hidden";
    if (newHighScoreThisGame) {
        ifHighscore.style.display = "flex";
    }
}

let intervalIdGameLoop;

function gameLoop() {
    let nextX = head().x;
    let nextY = head().y;

    if (direction === "left") {
        nextY--;
    } else if (direction === "right") {
        nextY++;
    } else if (direction === "up") {
        nextX--;
    } else if (direction === "down") {
        nextX++;
    }
    if (
        nextX < 0 ||
        nextY < 0 ||
        nextX >= numOfRow ||
        nextY >= numOfCol ||
        snake.some((seg, i) => i > 0 && seg.x === nextX && seg.y === nextY)
    ) {
        gameOver();
        clearInterval(intervalIdGameLoop);
        clearInterval(intervalIdDisplayTime);
        return;
    } else {
        if (direction === "left") {
            blocks[`${head().x}-${head().y - 1}`].classList.add("fill");
            blocks[`${tail().x}-${tail().y}`].classList.remove("fill");

            snake.pop();
            snake.unshift({ x: head().x, y: head().y - 1 });
        } else if (direction === "right") {
            blocks[`${head().x}-${head().y + 1}`].classList.add("fill");
            blocks[`${tail().x}-${tail().y}`].classList.remove("fill");

            snake.pop();
            snake.unshift({ x: head().x, y: head().y + 1 });
        } else if (direction === "up") {
            blocks[`${head().x - 1}-${head().y}`].classList.add("fill");
            blocks[`${tail().x}-${tail().y}`].classList.remove("fill");

            snake.pop();
            snake.unshift({ x: head().x - 1, y: head().y });
        } else if (direction === "down") {
            blocks[`${head().x + 1}-${head().y}`].classList.add("fill");
            blocks[`${tail().x}-${tail().y}`].classList.remove("fill");

            snake.pop();
            snake.unshift({ x: head().x + 1, y: head().y });
        }

        render();
        eatFood();
        if (score % pointsPerLevel === 0 && score > 0) {
            levelUp();
        }
    }
}

let foodX;
let foodY;

function displayingFood() {
    while (true) {
        foodX = Math.floor(Math.random() * numOfRow);
        foodY = Math.floor(Math.random() * numOfCol);
        if (
            foodX === numOfRow - 1 ||
            foodX === 0 ||
            foodY === numOfCol - 1 ||
            foodY === 0 ||
            snake.some((pos) => pos.x === foodX && pos.y === foodY)
        ) {
            continue;
        } else {
            blocks[`${foodX}-${foodY}`].classList.add("fillFood");
            break;
        }
    }
}

function eatFood() {
    if (foodX === head().x && foodY === head().y) {
        snake.unshift({ x: foodX, y: foodY });

        blocks[`${foodX}-${foodY}`].classList.remove("fillFood");
        blocks[`${foodX}-${foodY}`].classList.add("fill");
        score++;
        totalScore++;
        scoreID.textContent = score;
        finalScore.textContent = totalScore;
        totalScoreID.textContent = totalScore;
        if (totalScore > highScore) {
            newHighScoreThisGame = true;
            highScore = totalScore;

            gameOverPageTopHighScoreHighScore.textContent = highScore;
        }

        displayingFood();
    }
}

function levelUp() {
    score = 0;
    level++;
    finalResultLevel.textContent = level;
    levelID.textContent = level;
    clearInterval(intervalIdGameLoop);
    intervalIdGameLoop = setInterval(gameLoop, getSpeed());
    if (level > 10) {
        youWin.style.display = "flex";
        clearInterval(intervalIdGameLoop);
        clearInterval(intervalIdDisplayTime);
    }
}

function mainFun() {
    if (intervalIdGameLoop) {
        clearInterval(intervalIdGameLoop);
    }
    if (intervalIdDisplayTime) {
        clearInterval(intervalIdDisplayTime);
    }

    gameStartPage.style.display = "none";
    gameOverPage.style.display = "none";
    youWin.style.display = "none";
    mainGameGround.innerHTML = "";

    minutes = 0;
    seconds = 0;
    totalScore = 0;
    score = 0;
    level = 1;
    direction = "right";
    newHighScoreThisGame = false;

    scoreID.textContent = score;
    totalScoreID.textContent = totalScore;
    finalScore.textContent = totalScore;
    levelID.textContent = level;
    finalResultLevel.textContent = level;
    secondsID.textContent = "00";
    minutesID.textContent = "00";
    ifHighscore.style.display = "none";

    numOfCol = Math.floor(mainGameGround.clientWidth / widthOfBlock);
    numOfRow = Math.floor(mainGameGround.clientHeight / heightOfBlock);

    snake = [
        {
            x: centerBlock().centerX,
            y: centerBlock().centerY,
        },
        {
            x: centerBlock().centerX,
            y: centerBlock().centerY - 1,
        },
        {
            x: centerBlock().centerX,
            y: centerBlock().centerY - 2,
        },
    ];
    blocks = {};

    displayBlocksFun();
    displayTime();
    intervalIdGameLoop = setInterval(gameLoop, getSpeed());
    displayingFood();
}

function resetGame() {
    resultBar.style.visibility = "visible";
    mainFun();
}

startGameBtn.addEventListener("click", mainFun);
directionChecker();
resetGameBtn.addEventListener("click", resetGame);
