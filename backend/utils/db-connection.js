const { Sequelize } = require("sequelize");
require("dotenv").config();

const host = process.env.DB_HOST;
const port = process.env.DB_PORT;
const username = process.env.DB_USERNAME;
const password = process.env.DB_PASSWORD;
const database = process.env.DB_DATABASE;

console.log(password)

const sequelize = new Sequelize(database, username, password, {
  host,
  port,
  dialect: "mysql",
  ssl: false
});

(async ()=> {
    try {
        await sequelize.authenticate();
        console.log("Database connected!!!")
    } catch (error) {
        console.error("Error Connection Database: ", error)
    }
})();


module.exports = sequelize;