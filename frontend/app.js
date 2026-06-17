/*
 * ============================================================================
 * TODO APP - FRONTEND JAVASCRIPT
 * ============================================================================
 * 
 * This file contains all the JavaScript logic for our Todo application.
 * It handles:
 * - Communication with the backend API
 * - User interface updates
 * - Event handling (clicks, keyboard input, etc.)
 * - State management (keeping track of todos)
 * 
 * LEARNING CONCEPTS COVERED:
 * - Async/Await for handling asynchronous operations
 * - Fetch API for making HTTP requests
 * - DOM manipulation for updating the UI
 * - Error handling with try/catch blocks
 * - Event listeners for user interactions
 * ============================================================================
 */

// ============================================================================
// CONFIGURATION & STATE
// ============================================================================

/**
 * API_BASE_URL: The base URL for our backend API
 * 
 * This is where our Flask backend is running. All API requests will be sent
 * to this URL. If you deploy your backend to a different server, you would
 * change this URL accordingly.
 */
const API_BASE_URL = 'http://localhost:5000/api';

/**
 * STATE MANAGEMENT
 * 
 * In JavaScript, we need to keep track of our application's "state" - the
 * current data and settings. We use variables to store this information.
 */

// todos: An array that holds all our todo items
// We store them here so we can filter, sort, and display them without
// constantly asking the server for the data
let todos = [];

// currentFilter: Tracks which filter is active ('all', 'active', or 'completed')
// This determines which todos we show to the user
let currentFilter = 'all';

/**
 * DOM ELEMENT REFERENCES
 * 
 * The DOM (Document Object Model) represents our HTML page as a tree of objects.
 * We store references to HTML elements we'll need to interact with frequently.
 * This is more efficient than searching for them every time we need them.
 * 
 * document.getElementById() finds an element by its 'id' attribute in the HTML
 * document.querySelectorAll() finds all elements matching a CSS selector
 */
const todoInput = document.getElementById('todoInput');           // Input field for todo title
const todoDescription = document.getElementById('todoDescription'); // Textarea for description
const addBtn = document.getElementById('addBtn');                 // Button to add new todo
const todoList = document.getElementById('todoList');             // Container for todo items
const emptyState = document.getElementById('emptyState');         // "No todos" message
const loadingState = document.getElementById('loadingState');     // Loading spinner
const errorState = document.getElementById('errorState');         // Error message display
const errorMessage = document.getElementById('errorMessage');     // Error text element
const retryBtn = document.getElementById('retryBtn');             // Retry button for errors
const todoCount = document.getElementById('todoCount');           // Task counter display
const filterButtons = document.querySelectorAll('.filter-btn');   // All filter buttons
const toast = document.getElementById('toast');                   // Notification popup

// ============================================================================
// APPLICATION INITIALIZATION
// ============================================================================

/**
 * DOMContentLoaded Event Listener
 * 
 * This event fires when the HTML document has been completely loaded and parsed.
 * We wait for this event before running our code to ensure all HTML elements
 * exist before we try to interact with them.
 * 
 * Think of it like waiting for a stage to be fully set up before the actors
 * start performing.
 */
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
    setupEventListeners();
});

/**
 * setupEventListeners()
 * 
 * This function sets up all the event listeners for user interactions.
 * Event listeners "listen" for specific events (like clicks or key presses)
 * and run code when those events happen.
 * 
 * We set these up once at the start rather than in the HTML to keep our
 * code organized and maintainable.
 */
function setupEventListeners() {
    // ========================================================================
    // ADD TODO BUTTON CLICK
    // ========================================================================
    // When the user clicks the "Add" button, call handleAddTodo()
    addBtn.addEventListener('click', handleAddTodo);
    
    // ========================================================================
    // KEYBOARD SHORTCUT - ENTER KEY
    // ========================================================================
    // Listen for key presses in the todo input field
    // 'keypress' fires when a key is pressed down
    todoInput.addEventListener('keypress', (e) => {
        // e.key tells us which key was pressed
        // We check for 'Enter' and make sure Shift isn't held down
        // (Shift+Enter might be used for line breaks in other contexts)
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault(); // Stop the default Enter key behavior
            handleAddTodo();    // Add the todo
        }
    });

    // ========================================================================
    // FILTER BUTTONS
    // ========================================================================
    // Loop through each filter button and add a click listener
    // forEach() runs the provided function for each element in the array
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Get the filter type from the button's data-filter attribute
            // (e.g., "all", "active", or "completed")
            currentFilter = btn.dataset.filter;
            
            // Remove 'active' class from all buttons
            filterButtons.forEach(b => b.classList.remove('active'));
            
            // Add 'active' class to the clicked button
            btn.classList.add('active');
            
            // Re-render the todo list with the new filter
            renderTodos();
        });
    });

    // ========================================================================
    // RETRY BUTTON (for connection errors)
    // ========================================================================
    retryBtn.addEventListener('click', () => {
        hideError();    // Hide the error message
        fetchTodos();   // Try to fetch todos again
    });
}

/**
 * initializeApp()
 * 
 * ASYNC FUNCTION EXPLANATION:
 * The 'async' keyword makes this function asynchronous, meaning it can
 * perform operations that take time (like fetching data from a server)
 * without blocking the rest of the code.
 * 
 * This is the first function that runs when the app starts.
 * It shows a loading spinner and then fetches the todos from the server.
 */
async function initializeApp() {
    showLoading();      // Show loading spinner
    await fetchTodos(); // Wait for todos to be fetched before continuing
}

// ============================================================================
// API FUNCTIONS - COMMUNICATING WITH THE BACKEND
// ============================================================================

/**
 * fetchTodos()
 * 
 * PURPOSE: Get all todos from the backend server
 * 
 * ASYNC/AWAIT EXPLANATION:
 * - 'async' makes this function return a Promise (a placeholder for future data)
 * - 'await' pauses execution until the Promise resolves (data arrives)
 * - This lets us write asynchronous code that looks synchronous and is easier to read
 * 
 * WHY ASYNC/AWAIT?
 * Network requests take time. Without async/await, our code would freeze
 * waiting for the server to respond. With it, the browser can do other things
 * while waiting, keeping the UI responsive.
 * 
 * ERROR HANDLING:
 * We use try/catch to handle errors gracefully. If something goes wrong
 * (server is down, network error, etc.), the catch block runs instead of
 * crashing the app.
 */
async function fetchTodos() {
    try {
        // ====================================================================
        // STEP 1: Make the HTTP request
        // ====================================================================
        // fetch() is a built-in JavaScript function for making HTTP requests
        // It returns a Promise that resolves to a Response object
        // 'await' pauses here until the server responds
        const response = await fetch(`${API_BASE_URL}/todos`);
        
        // ====================================================================
        // STEP 2: Check if the request was successful
        // ====================================================================
        // response.ok is true if the status code is 200-299 (success)
        // If not, we throw an error to jump to the catch block
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        // ====================================================================
        // STEP 3: Parse the JSON response
        // ====================================================================
        // The server sends data as JSON (JavaScript Object Notation)
        // response.json() converts it to a JavaScript object
        // This is also asynchronous, so we use 'await'
        const data = await response.json();
        
        // ====================================================================
        // STEP 4: Process the data
        // ====================================================================
        // Our backend sends responses in this format:
        // { success: true/false, data: [...], error: "message" }
        if (data.success) {
            // Update our local todos array with the data from the server
            todos = data.data;
            
            // Update the UI
            hideLoading();  // Hide the loading spinner
            hideError();    // Hide any error messages
            renderTodos();  // Display the todos
        } else {
            // The request succeeded but the backend reported an error
            throw new Error(data.error || 'Failed to fetch todos');
        }
    } catch (error) {
        // ====================================================================
        // ERROR HANDLING
        // ====================================================================
        // If anything goes wrong in the try block, we end up here
        // This could be:
        // - Network error (server is down, no internet)
        // - Server error (500 status code)
        // - JSON parsing error
        // - Any error we threw manually
        
        console.error('Error fetching todos:', error);
        hideLoading();
        showError(error.message || 'Unable to connect to the server. Please make sure the backend is running.');
    }
}

/**
 * createTodo(title, description)
 * 
 * PURPOSE: Send a new todo to the backend to be saved
 * 
 * PARAMETERS:
 * @param {string} title - The todo title (required)
 * @param {string} description - The todo description (optional, defaults to empty string)
 * 
 * RETURNS:
 * @returns {boolean} - true if successful, false if failed
 * 
 * HTTP METHOD: POST
 * POST is used to create new resources on the server
 */
async function createTodo(title, description = '') {
    try {
        // ====================================================================
        // STEP 1: Make the POST request
        // ====================================================================
        const response = await fetch(`${API_BASE_URL}/todos`, {
            method: 'POST',  // HTTP method for creating resources
            
            // Headers tell the server what kind of data we're sending
            headers: {
                'Content-Type': 'application/json',  // We're sending JSON
            },
            
            // body contains the data we're sending
            // JSON.stringify() converts a JavaScript object to a JSON string
            body: JSON.stringify({
                title: title.trim(),           // Remove whitespace from ends
                description: description.trim(),
                completed: false               // New todos start as incomplete
            }),
        });

        // ====================================================================
        // STEP 2: Parse the response
        // ====================================================================
        const data = await response.json();

        // ====================================================================
        // STEP 3: Handle the response
        // ====================================================================
        if (data.success) {
            // Add the new todo to the beginning of our local array
            // unshift() adds to the start (newest first)
            todos.unshift(data.data);
            
            // Update the display
            renderTodos();
            
            // Show success message
            showToast('Todo added successfully!', 'success');
            
            return true;  // Indicate success
        } else {
            // Backend reported an error
            throw new Error(data.message || 'Failed to create todo');
        }
    } catch (error) {
        // Handle any errors
        console.error('Error creating todo:', error);
        showToast(error.message || 'Failed to add todo', 'error');
        return false;  // Indicate failure
    }
}

/**
 * updateTodo(id, updates)
 * 
 * PURPOSE: Update an existing todo on the server
 * 
 * PARAMETERS:
 * @param {number} id - The ID of the todo to update
 * @param {object} updates - An object containing the fields to update
 *                          Example: { completed: true } or { title: "New title" }
 * 
 * HTTP METHOD: PUT
 * PUT is used to update existing resources on the server
 * 
 * WHY PARTIAL UPDATES?
 * We only send the fields that changed, not the entire todo object.
 * This is more efficient and follows REST API best practices.
 */
async function updateTodo(id, updates) {
    try {
        // ====================================================================
        // STEP 1: Make the PUT request
        // ====================================================================
        // Note: We include the todo ID in the URL
        const response = await fetch(`${API_BASE_URL}/todos/${id}`, {
            method: 'PUT',  // HTTP method for updating resources
            headers: {
                'Content-Type': 'application/json',
            },
            // Only send the fields that need to be updated
            body: JSON.stringify(updates),
        });

        // ====================================================================
        // STEP 2: Parse and handle the response
        // ====================================================================
        const data = await response.json();

        if (data.success) {
            // ================================================================
            // STEP 3: Update our local copy
            // ================================================================
            // Find the index of the todo in our local array
            // findIndex() returns the index of the first element that matches
            const index = todos.findIndex(t => t.id === id);
            
            if (index !== -1) {  // -1 means not found
                // Replace the old todo with the updated one from the server
                todos[index] = data.data;
                
                // Re-render to show the changes
                renderTodos();
            }
            return true;
        } else {
            throw new Error(data.message || 'Failed to update todo');
        }
    } catch (error) {
        console.error('Error updating todo:', error);
        showToast(error.message || 'Failed to update todo', 'error');
        return false;
    }
}

/**
 * deleteTodo(id)
 * 
 * PURPOSE: Delete a todo from the server
 * 
 * PARAMETERS:
 * @param {number} id - The ID of the todo to delete
 * 
 * HTTP METHOD: DELETE
 * DELETE is used to remove resources from the server
 */
async function deleteTodo(id) {
    try {
        // ====================================================================
        // STEP 1: Make the DELETE request
        // ====================================================================
        const response = await fetch(`${API_BASE_URL}/todos/${id}`, {
            method: 'DELETE',  // HTTP method for deleting resources
        });

        // ====================================================================
        // STEP 2: Parse and handle the response
        // ====================================================================
        const data = await response.json();

        if (data.success) {
            // ================================================================
            // STEP 3: Remove from our local array
            // ================================================================
            // filter() creates a new array with only the items that pass the test
            // We keep all todos except the one with the matching ID
            todos = todos.filter(t => t.id !== id);
            
            // Update the display
            renderTodos();
            
            // Show success message
            showToast('Todo deleted successfully!', 'success');
            
            return true;
        } else {
            throw new Error(data.message || 'Failed to delete todo');
        }
    } catch (error) {
        console.error('Error deleting todo:', error);
        showToast(error.message || 'Failed to delete todo', 'error');
        return false;
    }
}

// ============================================================================
// EVENT HANDLERS - RESPONDING TO USER ACTIONS
// ============================================================================

/**
 * handleAddTodo()
 * 
 * PURPOSE: Handle the "Add Todo" button click or Enter key press
 * 
 * This function:
 * 1. Gets the values from the input fields
 * 2. Validates that a title was entered
 * 3. Calls createTodo() to save it
 * 4. Clears the input fields if successful
 */
async function handleAddTodo() {
    // Get the values and remove whitespace from the ends
    const title = todoInput.value.trim();
    const description = todoDescription.value.trim();

    // ========================================================================
    // VALIDATION
    // ========================================================================
    // Check if the title is empty
    if (!title) {
        showToast('Please enter a todo title', 'error');
        todoInput.focus();  // Put cursor back in the input field
        return;  // Exit the function early
    }

    // ========================================================================
    // CREATE THE TODO
    // ========================================================================
    // 'await' pauses here until createTodo() finishes
    const success = await createTodo(title, description);
    
    // ========================================================================
    // CLEAR THE FORM (only if successful)
    // ========================================================================
    if (success) {
        todoInput.value = '';           // Clear the title input
        todoDescription.value = '';     // Clear the description
        todoInput.focus();              // Put cursor back in title input
    }
}

/**
 * handleToggleTodo(id)
 * 
 * PURPOSE: Toggle a todo between completed and incomplete
 * 
 * This function is called when the user clicks the checkbox next to a todo.
 * It finds the todo, flips its completed status, and updates the server.
 * 
 * @param {number} id - The ID of the todo to toggle
 */
async function handleToggleTodo(id) {
    // Find the todo in our local array
    // find() returns the first element that matches, or undefined if not found
    const todo = todos.find(t => t.id === id);
    
    if (todo) {
        // Update the todo with the opposite of its current completed status
        // !todo.completed means "not completed" (flips true to false or vice versa)
        await updateTodo(id, { completed: !todo.completed });
    }
}

/**
 * handleDeleteTodo(id)
 * 
 * PURPOSE: Delete a todo after user confirmation
 * 
 * This function is called when the user clicks the delete button.
 * It shows a confirmation dialog before actually deleting.
 * 
 * @param {number} id - The ID of the todo to delete
 */
async function handleDeleteTodo(id) {
    // confirm() shows a browser dialog with OK and Cancel buttons
    // It returns true if the user clicks OK, false if they click Cancel
    if (confirm('Are you sure you want to delete this todo?')) {
        await deleteTodo(id);
    }
}

// ============================================================================
// RENDER FUNCTIONS - UPDATING THE USER INTERFACE
// ============================================================================

/**
 * renderTodos()
 * 
 * PURPOSE: Display the todos on the page
 * 
 * This is the main function that updates what the user sees.
 * It's called whenever the todos change or the filter changes.
 * 
 * PROCESS:
 * 1. Get the filtered list of todos
 * 2. Update the task counter
 * 3. Clear the current display
 * 4. Show empty state if no todos, or render each todo
 */
function renderTodos() {
    // ========================================================================
    // STEP 1: Get filtered todos
    // ========================================================================
    const filteredTodos = getFilteredTodos();
    
    // ========================================================================
    // STEP 2: Update the counter
    // ========================================================================
    updateTodoCount(filteredTodos.length);

    // ========================================================================
    // STEP 3: Clear the current list
    // ========================================================================
    // innerHTML = '' removes all child elements
    todoList.innerHTML = '';

    // ========================================================================
    // STEP 4: Handle empty state
    // ========================================================================
    if (filteredTodos.length === 0) {
        showEmptyState();
        return;  // Exit early, nothing more to do
    }

    hideEmptyState();

    // ========================================================================
    // STEP 5: Render each todo
    // ========================================================================
    // forEach() runs the provided function for each todo in the array
    filteredTodos.forEach(todo => {
        const todoElement = createTodoElement(todo);
        todoList.appendChild(todoElement);  // Add to the DOM
    });
}

/**
 * createTodoElement(todo)
 * 
 * PURPOSE: Create the HTML element for a single todo
 * 
 * This function builds the DOM structure for displaying a todo item.
 * It includes the checkbox, title, description, date, and delete button.
 * 
 * @param {object} todo - The todo object from the server
 * @returns {HTMLElement} - A div element containing the todo's HTML
 * 
 * DOM MANIPULATION:
 * Instead of writing HTML directly, we create elements programmatically.
 * This is safer and more flexible than string concatenation.
 */
function createTodoElement(todo) {
    // ========================================================================
    // STEP 1: Create the container element
    // ========================================================================
    const div = document.createElement('div');
    
    // Set the CSS classes
    // Template literal with conditional: if completed, add 'completed' class
    div.className = `todo-item ${todo.completed ? 'completed' : ''}`;
    
    // Store the todo ID as a data attribute for easy reference
    div.dataset.id = todo.id;

    // ========================================================================
    // STEP 2: Format the creation date
    // ========================================================================
    // Convert the ISO date string to a readable format
    const createdDate = new Date(todo.created_at).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });

    // ========================================================================
    // STEP 3: Build the HTML structure
    // ========================================================================
    // We use innerHTML here for convenience, but escape user input first
    // Template literals (backticks) allow multi-line strings and ${} for variables
    div.innerHTML = `
        <div class="todo-header">
            <div class="todo-checkbox ${todo.completed ? 'checked' : ''}" 
                 onclick="handleToggleTodo(${todo.id})">
            </div>
            <div class="todo-content">
                <h3>${escapeHtml(todo.title)}</h3>
                ${todo.description ? `<p class="todo-description">${escapeHtml(todo.description)}</p>` : ''}
                <div class="todo-meta">Created: ${createdDate}</div>
            </div>
        </div>
        <div class="todo-actions">
            <button class="todo-btn todo-btn-delete" onclick="handleDeleteTodo(${todo.id})">
                🗑️ Delete
            </button>
        </div>
    `;

    return div;
}

/**
 * getFilteredTodos()
 * 
 * PURPOSE: Filter todos based on the current filter setting
 * 
 * @returns {Array} - Array of todos matching the current filter
 * 
 * ARRAY FILTER METHOD:
 * filter() creates a new array with only the elements that pass a test.
 * The test is provided as a function that returns true or false.
 */
function getFilteredTodos() {
    switch (currentFilter) {
        case 'active':
            // Return only incomplete todos
            // !t.completed means "not completed"
            return todos.filter(t => !t.completed);
        
        case 'completed':
            // Return only completed todos
            return todos.filter(t => t.completed);
        
        default:
            // Return all todos
            return todos;
    }
}

/**
 * updateTodoCount(count)
 * 
 * PURPOSE: Update the task counter display
 * 
 * This shows "X task" or "X tasks" depending on the count.
 * 
 * @param {number} count - The number of todos to display
 */
function updateTodoCount(count) {
    // Use singular "task" if count is 1, plural "tasks" otherwise
    // This is called a ternary operator: condition ? valueIfTrue : valueIfFalse
    const taskText = count === 1 ? 'task' : 'tasks';
    
    // Update the text content of the counter element
    todoCount.textContent = `${count} ${taskText}`;
}

// ============================================================================
// UI STATE FUNCTIONS - SHOWING/HIDING DIFFERENT STATES
// ============================================================================

/**
 * These functions control which UI state is visible:
 * - Loading state (spinner)
 * - Empty state (no todos message)
 * - Error state (connection error)
 * - Normal state (todo list)
 * 
 * Only one state should be visible at a time.
 */

function showLoading() {
    loadingState.classList.add('show');
    todoList.style.display = 'none';
    emptyState.style.display = 'none';
    errorState.style.display = 'none';
}

function hideLoading() {
    loadingState.classList.remove('show');
    todoList.style.display = 'flex';
}

function showEmptyState() {
    emptyState.classList.add('show');
    todoList.style.display = 'none';
}

function hideEmptyState() {
    emptyState.classList.remove('show');
    todoList.style.display = 'flex';
}

function showError(message) {
    errorMessage.textContent = message;
    errorState.style.display = 'block';
    todoList.style.display = 'none';
    emptyState.style.display = 'none';
}

function hideError() {
    errorState.style.display = 'none';
}

/**
 * showToast(message, type)
 * 
 * PURPOSE: Show a temporary notification message
 * 
 * Toast notifications are small popup messages that appear briefly
 * to give feedback to the user (like "Todo added successfully!").
 * 
 * @param {string} message - The message to display
 * @param {string} type - The type of message ('success' or 'error')
 * 
 * TIMING:
 * The toast appears for 3 seconds (3000 milliseconds) then disappears.
 * We use setTimeout() to schedule the hiding after a delay.
 */
function showToast(message, type = 'success') {
    toast.textContent = message;
    toast.className = `toast ${type}`;  // Add the type class for styling
    toast.classList.add('show');        // Add 'show' class to make it visible

    // setTimeout() runs a function after a specified delay (in milliseconds)
    setTimeout(() => {
        toast.classList.remove('show');  // Remove 'show' class to hide it
    }, 3000);  // 3000ms = 3 seconds
}

// ============================================================================
// UTILITY FUNCTIONS - HELPER FUNCTIONS
// ============================================================================

/**
 * escapeHtml(text)
 * 
 * PURPOSE: Prevent XSS (Cross-Site Scripting) attacks
 * 
 * XSS EXPLANATION:
 * If a user enters malicious HTML/JavaScript in a todo title like:
 * <script>alert('hacked!')</script>
 * 
 * And we display it directly, the script would run! This is a security risk.
 * 
 * SOLUTION:
 * This function converts special HTML characters to their safe equivalents:
 * < becomes <
 * > becomes >
 * & becomes &
 * 
 * This way, the text is displayed as text, not executed as code.
 * 
 * @param {string} text - The text to escape
 * @returns {string} - The escaped text safe for HTML
 */
function escapeHtml(text) {
    // Create a temporary div element
    const div = document.createElement('div');
    
    // Set the text content (this automatically escapes HTML)
    div.textContent = text;
    
    // Get the innerHTML (which now contains the escaped version)
    return div.innerHTML;
}

// ============================================================================
// AUTO-REFRESH - KEEPING DATA IN SYNC
// ============================================================================

/**
 * setInterval() runs a function repeatedly at a specified interval.
 * 
 * WHY AUTO-REFRESH?
 * If multiple users are using the app, or if you have it open in multiple
 * tabs, the todos might change on the server. Auto-refresh keeps your view
 * up to date.
 * 
 * INTERVAL: 30 seconds (30000 milliseconds)
 * 
 * CONDITION: Only refresh if we're not showing an error
 * If the server is down, we don't want to keep trying every 30 seconds
 * and spamming the console with errors.
 */
setInterval(() => {
    // Check if error state is hidden (not displayed)
    if (!errorState.style.display || errorState.style.display === 'none') {
        fetchTodos();  // Refresh the todos
    }
}, 30000);  // 30000ms = 30 seconds

// ============================================================================
// END OF FILE
// ============================================================================
// Made with ❤️ by Bob

// Made with Bob
