const express = require('express')
const path = require('path')
const http = require('http')
const socket = require('socket.io')
const { Chess } = require('chess.js')

const app = express()
const chess = new Chess()
const server = http.createServer(app)
const io = socket(server)

app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(express.static(path.join(__dirname, "public")))
app.set("view engine", "ejs")

app.get('/', async (req, res) => {
    res.render("index")
})
let player = {}
let currentPlayer = "w"

io.on("connection", (uniquesocket) => {
    console.log("Player Connecting....");

    if (!player.white) {
        player.white = uniquesocket.id;
        uniquesocket.emit("playerRole", "w")
    } else if (!player.black) {
        player.black = uniquesocket.id;
        uniquesocket.emit("playerRole", "b")
    }
    else {
        uniquesocket.emit("spectatorRole")
    }

    uniquesocket.on("disconnect", () => {
        console.log("Disconnected");
        if (uniquesocket.id === player.white) {
            delete player.white;
        } else if (uniquesocket.id === player.black) {
            delete player.black;
        }
    })

    uniquesocket.on("move", (move) => {
        try {
            if (chess.turn() === "w" && uniquesocket.id !== player.white) return
            if (chess.turn() === "b" && uniquesocket.id !== player.black) return

            const result = chess.move(move)

            if (result) {
                currentPlayer = chess.turn()
                io.emit("move", move);
                io.emit("boardState", chess.fen())
            }
            else {
                console.log("Invalid Move");
                uniquesocket.emit("invalidMove", move)
            }

        } catch (error) {
            console.log(error);
            uniquesocket.emit("invalidMove", move)
        }
    })
})
server.listen(3000)

