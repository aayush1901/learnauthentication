import express from "express";
import db from '../src/index.js'
import { userTable ,userSessions } from '../src/db/schema.js'
import {randomBytes,createHmac} from 'node:crypto'
import { eq } from "drizzle-orm"
import jwt  from "jsonwebtoken";

const router = express.Router();

// console.log("DB Instance:", db ? "✅ Loaded" : "❌ Not found");
// console.log("User Table:", userTable ? "✅ Loaded" : "❌ Not found");

router.get('/',async(req,res)=>{
    const user = req.user;
    if(!user)return res.status(404).json({error: "you are not logged in"});

    return res.json({user});
}) // returns current logged in user

router.post('/signup',async(req,res)=>{
    const {name,email,password} = req.body; 

    if(!name || !password || !email)return res.status(400).json({error: "name, password and email are required fields"});

    const [existingUser] = await db.select().from(userTable).where(table => eq(table.email,email));

    if(existingUser)return res.status(400).json({err:"user with this email already exists"});


    const salt = randomBytes(256).toString('hex');
    const hashedPassword = createHmac('sha256',salt).update(password).digest('hex');
    const [user] = await db.insert(userTable).values({
        name,
        email,
        password:hashedPassword,
        salt,
    }).returning({id:userTable.id});

    return res.status(201).json({success: "account created successfully",
        id: user.id
    });

}); //signup
router.post('/login',async(req,res)=>{
     const {email,password} = req.body;

     const [Exist_user] =  await db.select().from(userTable).where(table=>eq(table.email, email));

     if(!Exist_user)return res.status(404).json({err:"No such user found"});


     const newHashedPassword = createHmac('sha256',Exist_user.salt).update(password).digest('hex');

     if(newHashedPassword == Exist_user.password){
    //     const [session] = await db.insert(userSessions).values({
    //         userId : Exist_user.id,

    //     }).returning({id: userSessions.id});
    //     return res.status(201).json({status:'success' ,'sessionId' : session.id});
    // } here we were working with stateful session generation but now i will consider the stateless state generation.

    const payload = {
        id:Exist_user.id,
        email:Exist_user.email,
        name: Exist_user.name
    }

    const token = jwt.sign(payload,process.env.SECRET_KEY,{expiresIn:'1m'});
    return res.status(201).json({status:"Success",token:token});
}
    return res.status(400).json({error:"wrong password"});
});//


router.patch('/',async(req,res,)=>{
    const user = req.user;

    if(!user){
        return res.status(404).json({err:"you are not logged in"});
    }

    const {name} = req.body;

    await db.update(userTable).set({name}).where(eq(user.id,userTable.id));

    return res.status(201).json({success:"name updated successfully"});
})
export default router;