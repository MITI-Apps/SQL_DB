import express from "express"
import getDatabase from "./db.js";
import type { Request, Response, Application } from "express"

const app = express();
const PORT = 3000;

//middleware
app.use(express.json());

//fetch all users 
app.get('/users', async (req: Request, res: Response) => {
   try {
    const db = await getDatabase();
    const users = await db.all(`SELECT * FROM users`)
    res.json(users);
   } catch (error) {
     res.status(500).json({ error: (error as Error).message})
   }
});

app.get('/users/:id', async (req: Request, res: Response) => {
    const { id } = req.params;
    try {
        const db = await getDatabase();
        const user = await db.get(`
            SELECT * FROM users
              WHERE id = ? 
            `, [ id ]
        );
        if (!user){
            return res.status(404).json({ error: 'User not found' })
        };
        res.status(200).json(user);
    } catch (error) {
        res.status(500).json({ error: (error as Error).message})
    }
});

app.post('/users', async (req: Request, res: Response) => {
    const { name, email, age } = req.body
    if (!name || !email || !age){
        return res.status(400).json({ error: 'Name, email and age are required' });
    }
    try{
       const db = await getDatabase();
       const result = await db.run(
        `INSERT INTO users (name, email, age) 
           VALUES(?, ?, ?)`, 
           [name, email, age]
       );
       console.log(result);
       res.status(201).json({ id: result.lastID, name, email, age })
    } catch (error){
        res.status(500).json({ error: (error as Error).message})
    }
});

app.put('/users/:id', async (req: Request, res: Response) => {
    const { id } = req.params;
    const { name, email, age } = req.body
    if (!name || !email || !age){
        return res.status(400).json({ error: 'Name, email and age are required' });
    }
    try{
        const db = await getDatabase();
        const result = await db.run(
            `UPDATE users
              SET name = ?, email = ?, age = ?
              WHERE id = ?
            `, [ name, email, age, id]
        );
        if (result.changes === 0){
            res.status(404).json({ error: 'User not found' })
        }
        res.json({ id: Number(id), name, email, age });
    } catch (error){
        res.status(500).json({ error: (error as Error).message });
    };
});

app.delete('/users/:id', async (req: Request, res: Response) => {
    const { id } = req.params;
    try {
        const db = await getDatabase();
        const result = await db.run(`
            DELETE FROM users 
            WHERE id = ?
            `, [ id ]
        );
        if ( result.changes === 0 ){
            return res.status(404).json({ error: 'User not found' })
        }
        res.json({ message: "User deleted successfully", id: Number(id)});
    } catch (error) {
        res.status(500).json({
            error: (error as Error).message
        });
    }
});

app.listen(PORT, async () => {
    try{
        await getDatabase(); // Initialize DB on boot
        console.log(`⚡️[server]: Server is running at http://localhost:${PORT}`);
    } catch (error){
        console.error("Failed to initialize database:", error);
    }
});