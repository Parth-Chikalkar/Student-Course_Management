const mysql = require('mysql2');
const env = require('dotenv').config();

const dbConnect = ()=>{
    const connection = mysql.createConnection({
        host: 'localhost',
        user :'root',
        password : process.env.PASSWORD,
        database : 'university'
    })
    connection.connect((err)=>{
        if(err) console.log('Error connecting to database:', err);
        else console.log('Connected to database successfully!');

    })

    return connection;

}

module.exports =  {dbConnect} ;