import express from "express";
import bootstrap from "./app.controller.js";
import dotenv from "dotenv";
import chalk from "chalk";
const app = express();
const port = process.env.PORT ||5200;
dotenv.config({path: "./src/config/.env"});
await bootstrap(app,express);
app.listen(port, () => console.log(
    chalk.bgGreen(chalk.black(` app listening on port ${port}!`))
)
);