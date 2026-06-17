# Backend Setup Instructions

## Quick Start

### 1. Create Virtual Environment
```bash
cd backend
python3 -m venv venv
```

### 2. Activate Virtual Environment

**macOS/Linux:**
```bash
source venv/bin/activate
```

**Windows:**
```bash
venv\Scripts\activate
```

### 3. Install Dependencies
```bash
pip install -r requirements.txt
```

### 4. Run the Application
```bash
python app.py
```

Server will start at: `http://localhost:5000`

## Testing the API

### Health Check
```bash
curl http://localhost:5000/api/health
```

### Create a Todo
```bash
curl -X POST http://localhost:5000/api/todos \
  -H "Content-Type: application/json" \
  -d '{"title": "Test Todo", "description": "Testing the API"}'
```

### Get All Todos
```bash
curl http://localhost:5000/api/todos
```

### Update a Todo
```bash
curl -X PUT http://localhost:5000/api/todos/1 \
  -H "Content-Type: application/json" \
  -d '{"completed": true}'
```

### Delete a Todo
```bash
curl -X DELETE http://localhost:5000/api/todos/1
```

## Troubleshooting

**Port already in use?**
Change the port in `app.py` line 133:
```python
app.run(host='0.0.0.0', port=5001, debug=True)
```

**Import errors?**
Ensure virtual environment is activated and dependencies installed.

**Database errors?**
Reset the database:
```bash
rm instance/todos.db
python app.py