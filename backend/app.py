from flask import Flask, request, jsonify
from flask_cors import CORS
from database import db, init_db
from models import Todo
import traceback

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# Configuration
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///instance/todos.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

# Initialize database
init_db(app)


# Error handler for 404
@app.errorhandler(404)
def not_found(error):
    """Handle 404 errors."""
    return jsonify({
        'success': False,
        'error': 'Resource not found',
        'message': str(error)
    }), 404


# Error handler for 500
@app.errorhandler(500)
def internal_error(error):
    """Handle 500 errors."""
    db.session.rollback()
    return jsonify({
        'success': False,
        'error': 'Internal server error',
        'message': str(error)
    }), 500


# API Routes

@app.route('/api/todos', methods=['GET'])
def get_todos():
    """Get all todos."""
    try:
        todos = Todo.query.order_by(Todo.created_at.desc()).all()
        return jsonify({
            'success': True,
            'data': [todo.to_dict() for todo in todos],
            'count': len(todos)
        }), 200
    except Exception as e:
        app.logger.error(f"Error fetching todos: {str(e)}\n{traceback.format_exc()}")
        return jsonify({
            'success': False,
            'error': 'Failed to fetch todos',
            'message': str(e)
        }), 500


@app.route('/api/todos/<int:todo_id>', methods=['GET'])
def get_todo(todo_id):
    """Get a specific todo by ID."""
    try:
        todo = Todo.query.get(todo_id)
        if not todo:
            return jsonify({
                'success': False,
                'error': 'Todo not found',
                'message': f'No todo found with id {todo_id}'
            }), 404
        
        return jsonify({
            'success': True,
            'data': todo.to_dict()
        }), 200
    except Exception as e:
        app.logger.error(f"Error fetching todo {todo_id}: {str(e)}\n{traceback.format_exc()}")
        return jsonify({
            'success': False,
            'error': 'Failed to fetch todo',
            'message': str(e)
        }), 500


@app.route('/api/todos', methods=['POST'])
def create_todo():
    """Create a new todo."""
    try:
        # Validate content type
        if not request.is_json:
            return jsonify({
                'success': False,
                'error': 'Invalid content type',
                'message': 'Content-Type must be application/json'
            }), 400
        
        data = request.get_json()
        
        # Validate required fields
        if not data:
            return jsonify({
                'success': False,
                'error': 'No data provided',
                'message': 'Request body is empty'
            }), 400
        
        if 'title' not in data:
            return jsonify({
                'success': False,
                'error': 'Missing required field',
                'message': 'Title is required'
            }), 400
        
        if not data['title'].strip():
            return jsonify({
                'success': False,
                'error': 'Invalid input',
                'message': 'Title cannot be empty'
            }), 400
        
        # Create new todo
        new_todo = Todo(
            title=data['title'].strip(),
            description=data.get('description', '').strip(),
            completed=data.get('completed', False)
        )
        
        db.session.add(new_todo)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'data': new_todo.to_dict(),
            'message': 'Todo created successfully'
        }), 201
    except Exception as e:
        db.session.rollback()
        app.logger.error(f"Error creating todo: {str(e)}\n{traceback.format_exc()}")
        return jsonify({
            'success': False,
            'error': 'Failed to create todo',
            'message': str(e)
        }), 500


@app.route('/api/todos/<int:todo_id>', methods=['PUT'])
def update_todo(todo_id):
    """Update an existing todo."""
    try:
        # Validate content type
        if not request.is_json:
            return jsonify({
                'success': False,
                'error': 'Invalid content type',
                'message': 'Content-Type must be application/json'
            }), 400
        
        todo = Todo.query.get(todo_id)
        if not todo:
            return jsonify({
                'success': False,
                'error': 'Todo not found',
                'message': f'No todo found with id {todo_id}'
            }), 404
        
        data = request.get_json()
        if not data:
            return jsonify({
                'success': False,
                'error': 'No data provided',
                'message': 'Request body is empty'
            }), 400
        
        # Update fields if provided
        if 'title' in data:
            if not data['title'].strip():
                return jsonify({
                    'success': False,
                    'error': 'Invalid input',
                    'message': 'Title cannot be empty'
                }), 400
            todo.title = data['title'].strip()
        
        if 'description' in data:
            todo.description = data['description'].strip()
        
        if 'completed' in data:
            todo.completed = bool(data['completed'])
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'data': todo.to_dict(),
            'message': 'Todo updated successfully'
        }), 200
    except Exception as e:
        db.session.rollback()
        app.logger.error(f"Error updating todo {todo_id}: {str(e)}\n{traceback.format_exc()}")
        return jsonify({
            'success': False,
            'error': 'Failed to update todo',
            'message': str(e)
        }), 500


@app.route('/api/todos/<int:todo_id>', methods=['DELETE'])
def delete_todo(todo_id):
    """Delete a todo."""
    try:
        todo = Todo.query.get(todo_id)
        if not todo:
            return jsonify({
                'success': False,
                'error': 'Todo not found',
                'message': f'No todo found with id {todo_id}'
            }), 404
        
        db.session.delete(todo)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Todo deleted successfully',
            'data': {'id': todo_id}
        }), 200
    except Exception as e:
        db.session.rollback()
        app.logger.error(f"Error deleting todo {todo_id}: {str(e)}\n{traceback.format_exc()}")
        return jsonify({
            'success': False,
            'error': 'Failed to delete todo',
            'message': str(e)
        }), 500


# Health check endpoint
@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint."""
    return jsonify({
        'success': True,
        'status': 'healthy',
        'message': 'Todo API is running'
    }), 200


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)

# Made with Bob
