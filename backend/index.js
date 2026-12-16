const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const db = require('./utils/db-connection');
const loginRouter = require('./routers/login');
const signupRouter = require('./routers/signup');
require('dotenv').config();


const port = process.env.PORT || 4000;


const app = express();
app.use(express.json())
app.use(morgan());
app.use(cors());

// app.use('/api', (req, res, next)=> next());
app.use('/api/sign-up', signupRouter);
app.use('/api/login', loginRouter);


db.sync({force: false, alter: false}).then(()=> {
    app.listen(port, ()=> {
        console.log(`Server is running on http://localhost:${port}`)
    })
}).catch((error)=> {
    console.error("Error Starting server:", error);
})

