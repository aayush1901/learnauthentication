import express from 'express';
import userRouter from './routes/user.routes.js'
import db from './src/index.js'
import { userTable ,userSessions } from './src/db/schema.js'
import { eq } from "drizzle-orm"
import jwt from 'jsonwebtoken';

const app = express();

const PORT = process.env.PORT ?? 8000;

app.use(express.json());


app.use('/',async(req,res,next)=>{
    try{
    const tokenHeader = req.headers['authorization'];

    // header authorization = Bearer <TOKEN>

    if(!tokenHeader){
        return next();
    }

    if(!tokenHeader.startsWith('Bearer')){
        return res.status(400).json({msg:'the token must start with Bearer'});
    }

    const token = tokenHeader.split(' ')[1];

    const decode = jwt.verify(token,process.env.SECRET_KEY);
    req.user = decode;
    next();
}catch{
    next();
}
})

app.get('/',(req,res)=>{
    return res.json({status:'OK'});
})

app.use('/user',userRouter);


app.listen(PORT,()=>console.log(`server is running on port ${PORT}`));