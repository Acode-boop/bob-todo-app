# Todo Application - Technical Plan

## 1. Project Directory Structure

```
todo-app/
├── backend/
│   ├── app.py                 # Main Flask application
│   ├── models.py              # Database models
│   ├── config.py              # Configuration settings
│   ├── requirements.txt       # Python dependencies
│   └── instance/
│       └── todos.db          # SQLite database (auto-generated)
├── frontend/
│   ├── index.html            # Main HTML page
│   ├── css/
│   │   └── style.css         # Styling
│   └── js/
│       ├── app.js            # Main application logic
│       └── api.js            # API communication layer
└── docs/
    └── API.md                # API documentation
```

## 2. Database Schema

### Todos Table

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | INTEGER | PRIMARY KEY, AUTOINCREMENT | Unique identifier |
| title | TEXT | NOT NULL | Todo title/description |
| completed | BOOLEAN | NOT NULL, DEFAULT 0 | Completion status |
| created_at | DATETIME | NOT NULL, DEFAULT CURRENT_TIMESTAMP | Creation timestamp |
| updated_at | DATETIME | NOT NULL, DEFAULT CURRENT_TIMESTAMP | Last update timestamp |

**SQL Schema:**
```sql
CREATE TABLE todos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    completed BOOLEAN NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

## 3. API Endpoints

### Base URL: `http://localhost:5000/api`

| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|--------------|----------|
| GET | `/todos` | Get all todos | None | Array of todo objects |
| GET | `/todos/<id>` | Get specific todo | None | Single todo object |
| POST | `/todos` | Create new todo | `{"title": "string"}` | Created todo object |
| PUT | `/todos/<id>` | Update todo | `{"title": "string", "completed": boolean}` | Updated todo object |
| DELETE | `/todos/<id>` | Delete todo | None | Success message |

### Request/Response Examples

**GET /api/todos**
```json
Response (200 OK):
[
  {
    "id": 1,
    "title": "Buy groceries",
    "completed": false,
    "created_at": "2026-06-17T08:00:00Z",
    "updated_at": "2026-06-17T08:00:00Z"
  }
]
```

**POST /api/todos**
```json
Request:
{
  "title": "Learn Flask"
}

Response (201 Created):
{
  "id": 2,
  "title": "Learn Flask",
  "completed": false,
  "created_at": "2026-06-17T08:30:00Z",
  "updated_at": "2026-06-17T08:30:00Z"
}
```

**PUT /api/todos/2**
```json
Request:
{
  "title": "Learn Flask and JavaScript",
  "completed": true
}

Response (200 OK):
{
  "id": 2,
  "title": "Learn Flask and JavaScript",
  "completed": true,
  "created_at": "2026-06-17T08:30:00Z",
  "updated_at": "2026-06-17T09:00:00Z"
}
```

**DELETE /api/todos/2**
```json
Response (200 OK):
{
  "message": "Todo deleted successfully"
}
```

### Error Responses

| Status Code | Description | Example Response |
|-------------|-------------|------------------|
| 400 | Bad Request | `{"error": "Title is required"}` |
| 404 | Not Found | `{"error": "Todo not found"}` |
| 500 | Server Error | `{"error": "Internal server error"}` |

## 4. Technology Stack

### Backend
- **Python 3.8+**: Programming language
- **Flask 3.0+**: Web framework
- **Flask-CORS**: Handle Cross-Origin Resource Sharing
- **SQLite3**: Database (built-in with Python)
- **Flask-SQLAlchemy**: ORM for database operations

### Frontend
- **HTML5**: Structure
- **CSS3**: Styling (vanilla CSS, no framework needed)
- **JavaScript (ES6+)**: Logic and interactivity
- **Fetch API**: HTTP requests to backend

### Development Tools
- **pip**: Python package manager
- **venv**: Virtual environment
- **Python debugger**: Built-in debugging

### Why This Stack?

1. **Simplicity**: No complex build tools or frameworks
2. **No Installation Overhead**: SQLite requires no separate database server
3. **Learning-Friendly**: Clear separation of concerns
4. **Production-Ready**: Can be easily deployed to platforms like Heroku, PythonAnywhere, or Render

## 5. Application Architecture

```mermaid
graph TB
    A[Browser] -->|HTTP Requests| B[Flask Backend]
    B -->|CRUD Operations| C[SQLite Database]
    C -->|Data| B
    B -->|JSON Response| A
    
    subgraph Frontend
        A
        D[index.html]
        E[app.js]
        F[api.js]
        G[style.css]
    end
    
    subgraph Backend
        B
        H[app.py]
        I[models.py]
        J[config.py]
    end
    
    subgraph Database
        C
    end
```

## 6. Data Flow

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant API
    participant Database
    
    User->>Frontend: Interact with UI
    Frontend->>API: HTTP Request
    API->>Database: Query/Update
    Database->>API: Result
    API->>Frontend: JSON Response
    Frontend->>User: Update UI
```

## 7. Key Features

### Backend Features
- RESTful API design
- JSON request/response format
- CORS enabled for frontend communication
- Input validation
- Error handling with appropriate HTTP status codes
- Automatic timestamp management

### Frontend Features
- Single-page application (SPA)
- Real-time UI updates
- Add new todos
- Mark todos as complete/incomplete
- Edit todo titles
- Delete todos
- Filter todos (all/active/completed)
- Responsive design

## 8. Implementation Steps

1. **Setup Backend**
   - Create virtual environment
   - Install dependencies
   - Configure Flask app
   - Define database models
   - Implement API endpoints
   - Test with curl or Postman

2. **Setup Frontend**
   - Create HTML structure
   - Style with CSS
   - Implement API communication layer
   - Build UI interaction logic
   - Add event listeners
   - Test CRUD operations

3. **Integration Testing**
   - Test all API endpoints
   - Verify data persistence
   - Check error handling
   - Test edge cases

## 9. Dependencies

### Backend (requirements.txt)
```
Flask==3.0.0
Flask-CORS==4.0.0
Flask-SQLAlchemy==3.1.1
```

### Frontend
No external dependencies - uses vanilla JavaScript and native browser APIs.

## 10. Configuration

### Backend Configuration
- **Host**: `0.0.0.0` (accessible from network)
- **Port**: `5000`
- **Debug Mode**: `True` (development only)
- **Database**: SQLite file-based database

### CORS Configuration
- Allow all origins in development
- Restrict to specific domains in production

## 11. Security Considerations

For this basic version:
- Input validation on title field
- SQL injection prevention (via SQLAlchemy ORM)
- XSS prevention (proper HTML escaping)

Future enhancements could include:
- User authentication
- Rate limiting
- HTTPS enforcement
- Input sanitization

## 12. Testing Strategy

### Backend Testing
- Unit tests for each endpoint
- Database operation tests
- Error handling tests

### Frontend Testing
- Manual testing of UI interactions
- API integration tests
- Cross-browser compatibility

## 13. Deployment Considerations

### Local Development
```bash
# Backend
cd backend
python app.py

# Frontend
# Open index.html in browser or use simple HTTP server
python -m http.server 8000
```

### Production Deployment Options
1. **Heroku**: Easy deployment with Git
2. **PythonAnywhere**: Python-focused hosting
3. **Render**: Modern cloud platform
4. **DigitalOcean**: VPS with more control

## 14. Future Enhancements

Potential features to add later:
- User authentication and authorization
- Todo categories/tags
- Due dates and reminders
- Priority levels
- Search and filtering
- Bulk operations
- Data export/import
- Dark mode
- Mobile app version