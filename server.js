const express = require("express");
const http = require("http");
const path = require("path");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

const users = {};

/*
users = {
   socketId : username
}
*/

io.on("connection", (socket) => {

    console.log(`Connected: ${socket.id}`);

    socket.on("join", (username) => {

        users[socket.id] = username;

        io.emit("users", users);

    });

    socket.on(
        "private-message",
        ({ targetId, message }) => {

            io.to(targetId).emit(
                "private-message",
                {
                    from: users[socket.id],
                    fromId: socket.id,
                    text: message
                }
            );

        }
    );

    socket.on("disconnect", () => {

        delete users[socket.id];

        io.emit("users", users);

    });

});

app.get("/", (req, res) => {

    res.render("welcome");

});

app.get("/chat", (req, res) => {

    res.render("home", {
        username: req.query.name
    });

});

server.listen(2001, () => {

    console.log(
        "Server Started http://localhost:2001"
    );

});