import  sqlite3  from "sqlite3";
import { open, Database } from "sqlite";
import path from "path";

let dbInstance: null | Database = null

async function getDatabase(){
    if (dbInstance) return dbInstance;

    dbInstance = await open({
        filename: path.resolve(process.cwd(), 'database.sqlite'),
        driver: sqlite3.Database
    });

    // creating a table if it doesn,t exist already
    await dbInstance.exec(`
        CREATE TABLE IF NOT EXISTS users(
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          email TEXT UNIQUE NOT NULL,
          age INTEGER NOT NULL
        );
    `);
    return dbInstance;
}

export default getDatabase;