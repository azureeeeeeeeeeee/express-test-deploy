const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_PATH = path.join(__dirname, 'db.json');

app.use(express.json());

// Helper to read database
const readDB = () => {
    try {
        const data = fs.readFileSync(DB_PATH, 'utf8');
        return JSON.parse(data);
    } catch (err) {
        console.error('Error reading database:', err);
        return { todos: [] };
    }
};

// Helper to write database
const writeDB = (data) => {
    try {
        fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
    } catch (err) {
        console.error('Error writing database:', err);
    }
};

// Routes

// GET /todos - List all
app.get('/todos', (req, res) => {
    const db = readDB();
    res.json(db.todos);
});

// GET /todos/:id - Get one
app.get('/todos/:id', (req, res) => {
    const db = readDB();
    const todo = db.todos.find(t => t.id === parseInt(req.params.id));
    if (!todo) return res.status(404).json({ message: 'Todo not found' });
    res.json(todo);
});

// POST /todos - Create
app.post('/todos', (req, res) => {
    const { title } = req.body;
    if (!title) return res.status(400).json({ message: 'Title is required' });

    const db = readDB();
    const newTodo = {
        id: db.todos.length > 0 ? db.todos[db.todos.length - 1].id + 1 : 1,
        title,
        completed: false
    };
    db.todos.push(newTodo);
    writeDB(db);
    res.status(201).json(newTodo);
});

// PUT /todos/:id - Update
app.put('/todos/:id', (req, res) => {
    const { title, completed } = req.body;
    const db = readDB();
    const todoIndex = db.todos.findIndex(t => t.id === parseInt(req.params.id));
    
    if (todoIndex === -1) return res.status(404).json({ message: 'Todo not found' });

    if (title !== undefined) db.todos[todoIndex].title = title;
    if (completed !== undefined) db.todos[todoIndex].completed = completed;

    writeDB(db);
    res.json(db.todos[todoIndex]);
});

// DELETE /todos/:id - Delete
app.delete('/todos/:id', (req, res) => {
    const db = readDB();
    const newTodos = db.todos.filter(t => t.id !== parseInt(req.params.id));
    
    if (newTodos.length === db.todos.length) {
        return res.status(404).json({ message: 'Todo not found' });
    }

    db.todos = newTodos;
    writeDB(db);
    res.status(204).send();
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
