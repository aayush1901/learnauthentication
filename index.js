import express from 'express';

const app = express();
const PORT = 8000;

app.use(express.json());

const diary = {};
const EMAILS = new Set();

app.post('/signup',(req,res)=>{
    const { name, email, password } = req.body;
    if(EMAILS.has(email)){
        return res.status(400).json({"error":"this email already exists"});
    }

    // create a token for the user 
    const token = `${Date.now()}`

    // Do a entry in a diary
    diary[token]={name,email,password};
    EMAILS.add(email);

    return res.json({status: 'success',token});

});

app.post('/me',(req,res)=>{
    const {token} = req.body;
    if(!token){
        return res.status(400).json({err:'No token provided for login.'});
    }

    if(!(token in diary)){
        return res.json({err:'session expired'});
    }

    const entry = diary[token];

    return res.json({data:entry});
})


app.listen(PORT,()=>{console.log(`server started on port ${PORT}`)});