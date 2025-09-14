const socket = io()

const chess = new Chess()

const boardElement = document.querySelector(".chessboard")

let draggedPiece = null
let sourceSquare = null
let playerRole = null

const renderBoard = () => {


    const board = chess.board()
    boardElement.innerHTML = "";
    board.forEach((row, rowindex) => {
        row.forEach((square, squareIndex) => {
            const squareElement = document.createElement("div")
            squareElement.classList.add("square", (rowindex + squareIndex) % 2 === 0 ? "light" : "dark");

            squareElement.dataset.row = rowindex
            squareElement.dataset.col = squareIndex


            if (square) {
                const peiceElement = document.createElement("div")
                peiceElement.classList.add("peice", (square.color === "w") ? "white" : "black")
                peiceElement.innerHTML = getPieceUnicode(square)
                peiceElement.draggable = playerRole === square.color;


                peiceElement.addEventListener("dragstart", (e) => {
                    if (peiceElement.draggable) {
                        draggedPiece = peiceElement
                        sourceSquare = { row: rowindex, col: squareIndex }
                        e.dataTransfer.setData("text/plain", "")
                    }
                })

                peiceElement.addEventListener("draged", (e) => {
                    draggedPiece = null
                    sourceSquare = null
                })
                squareElement.appendChild(peiceElement)
            }

            squareElement.addEventListener("dragover",(e)=>{
                e.preventDefault()
            })
            squareElement.addEventListener("drop",(e)=>{
                e.preventDefault();
                if(draggedPiece){
                    const targetSource={
                        row:parseInt(squareElement.dataset.row),
                        col:parseInt(squareElement.dataset.col)
                    }
                    handleMove(sourceSquare,targetSource)
                }
            })
            boardElement.appendChild(squareElement)
        }
        )
    });

    if (playerRole==='b') {
        boardElement.classList.add("flipped")
    }
    else{
        boardElement.classList.remove("flipped")
    }

}
const handleMove = (source,target) => {
    const move= {
        from:`${String.fromCharCode(97+source.col)}${8-source.row}`,
        to:`${String.fromCharCode(97+target.col)}${8-target.row}`,
        promotion:"q"
    }
    socket.emit("move",move)
}
const getPieceUnicode = (peice) => {
  const unicodePieces = {
    p: "♟",
    r: "♜",
    n: "♞",
    b: "♝",
    q: "♛",
    k: "♚",
    P: "♙",
    R: "♖",
    N: "♘",
    B: "♗",
    Q: "♕",
    K: "♔"
  };
  return unicodePieces[peice.type] || "";
};

socket.on("playerRole",(role)=>{
    playerRole=role;
    renderBoard();
})

socket.on("spectatorRole",()=>{
    playerRole=null;
    renderBoard()
})
socket.on("boardState",(fen)=>{
    chess.load(fen)
    renderBoard()
})
socket.on("move",(move)=>{
    chess.move(move)
    renderBoard()
})

renderBoard()
