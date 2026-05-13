import express from 'express';
import userRouter from './routes/user.routes.js'
import db from './src/index.js'
import { userTable ,userSessions } from './src/db/schema.js'
import { eq } from "drizzle-orm"

const app = express();

const PORT = process.env.PORT ?? 8000;

app.use(express.json());


app.use('/',async(req,res,next)=>{
    const sessionId = req.headers['sessionid'];
    
        if(!sessionId){
            return next();
        }

    const [data] = await db
                    .select({
                        sessionId:userSessions.id,
                        id: userTable.id,
                        userId:userSessions.userId,
                        name: userTable.name,
                        email:userTable.email
                    })
                    .from(userSessions)
                    .rightJoin(userTable, eq(userTable.id,userSessions.userId))
                    .where(table=>eq(table.sessionId,sessionId));

        if(!data)return next();

        req.user=data;
        return next();
        

})

app.get('/',(req,res)=>{
    return res.json({status:'OK'});
})

app.use('/user',userRouter);


app.listen(PORT,()=>console.log(`server is running on port ${PORT}`));