// import { timestamp } from "drizzle-orm/gel-core";
import {uuid,varchar,text,pgTable,integer,timestamp} from "drizzle-orm/pg-core";


export const userTable=pgTable("users",{
    id:uuid().primaryKey().defaultRandom(),
    name:varchar({length:100}).notNull(),
    email:text().unique(),
    password:text().notNull(),
    salt:text().notNull(),
})


export const userSessions = pgTable('user_sessions',{
    id:uuid().primaryKey().defaultRandom(),
    userId:uuid().references(()=>userTable.id).notNull(),
    createdAt: timestamp().defaultNow().notNull(),

});