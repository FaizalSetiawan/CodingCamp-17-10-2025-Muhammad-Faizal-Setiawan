document.addEventListener('DOMContentLoaded', () => {
    // Selectors
    const todoForm = document.getElementById('todo-form');
    const todoInput = document.getElementById('todo-input');
    const dateInput = document.getElementById('date-input');
    const todoList = document.getElementById('todo-list');
    const deleteAllBtn = document.getElementById('delete-all-btn');
    const filterBtn = document.getElementById('filter-btn');
    const sortNewestBtn = document.getElementById('sort-newest-btn');
    const sortOldestBtn = document.getElementById('sort-oldest-btn');

    // Load todos from local storage and ensure createdAt exists
    let todos = JSON.parse(localStorage.getItem('todos')) || [];
    todos = todos.map(t => t.createdAt ? t : { ...t, createdAt: Date.now() });

    // Render todos on page load
    const renderTodos = () => {
        todoList.innerHTML = ''; // Clear the list before rendering
        if (todos.length === 0) {
            todoList.innerHTML = '<li class="empty-message">No task found</li>';
            return;
        }

        todos.forEach((todo, index) => {
            const todoItem = document.createElement('li');
            todoItem.classList.add('todo-item');
            if (todo.completed) {
                todoItem.classList.add('completed');
            }
            
            // Format the date
            const dueDate = todo.date ? new Date(todo.date).toLocaleDateString('en-GB') : 'No date';

            todoItem.innerHTML = `
                <span>${todo.text}</span>
                <span>${dueDate}</span>
                <span class="status">
                    <button class="${todo.completed ? 'undo-btn' : 'complete-btn'}" data-index="${index}">
                        ${todo.completed ? 'Undo' : 'Complete'}
                    </button>
                </span>
                <span class="actions">
                    <button class="delete-btn" data-index="${index}">🗑️</button>
                </span>
            `;
            todoList.appendChild(todoItem);
        });
    };

    // Save todos to local storage
    const saveTodos = () => {
        localStorage.setItem('todos', JSON.stringify(todos));
    };

    // Add a new todo
    todoForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const todoText = todoInput.value.trim();
        const todoDate = dateInput.value;

        // Input validation
        if (todoText === '') {
            alert('Please enter a task.');
            return;
        }

        // include createdAt so kita bisa sort berdasarkan waktu
        todos.push({ text: todoText, date: todoDate, completed: false, createdAt: Date.now() });
        saveTodos();
        renderTodos();
        todoInput.value = '';
        dateInput.value = '';
    });

    // Handle actions on the todo list (complete, delete)
    todoList.addEventListener('click', (e) => {
        const index = e.target.dataset.index;

        // Mark as complete or undo
        if (e.target.classList.contains('complete-btn') || e.target.classList.contains('undo-btn')) {
            todos[index].completed = !todos[index].completed;
        }
        
        // Delete a single todo
        if (e.target.classList.contains('delete-btn')) {
            todos.splice(index, 1);
        }
        
        saveTodos();
        renderTodos();
    });

    // Delete all todos
    deleteAllBtn.addEventListener('click', () => {
        if (confirm('Are you sure you want to delete all tasks?')) {
            todos = [];
            saveTodos();
            renderTodos();
        }
    });
    
    // Filter completed todos
    let isFiltered = false;
    filterBtn.addEventListener('click', () => {
        isFiltered = !isFiltered;
        if (isFiltered) {
            // sertakan index asli agar aksi (delete/complete) tetap merujuk ke item benar
            const filteredTodos = todos.map((t, i) => ({ ...t, index: i })).filter(todo => !todo.completed);
            renderFiltered(filteredTodos);
            filterBtn.textContent = 'Show All';
            filterBtn.style.backgroundColor = '#5a5a8c';
        } else {
            renderTodos();
            filterBtn.textContent = 'Filter';
            filterBtn.style.backgroundColor = '#4a4a7c';
        }
    });

    // A separate render function for filtered view to avoid complexity
    const renderFiltered = (filteredList) => {
        todoList.innerHTML = '';
        if (filteredList.length === 0) {
            todoList.innerHTML = '<li class="empty-message">No pending tasks</li>';
            return;
        }
        filteredList.forEach(todo => {
            // filteredList sudah berisi index asli sebagai todo.index
            const originalIndex = todo.index;
            
            const todoItem = document.createElement('li');
            todoItem.classList.add('todo-item');
            // No 'completed' class for filtered view
            
            const dueDate = todo.date ? new Date(todo.date).toLocaleDateString('en-GB') : 'No date';

            todoItem.innerHTML = `
                <span>${todo.text}</span>
                <span>${dueDate}</span>
                <span class="status">
                    <button class="complete-btn" data-index="${originalIndex}">Complete</button>
                </span>
                <span class="actions">
                    <button class="delete-btn" data-index="${originalIndex}">🗑️</button>
                </span>
            `;
            todoList.appendChild(todoItem);
        });
    }

    // Sorting functions (newest / oldest)
    const sortTodos = (order) => {
        todos.sort((a, b) => order === 'newest' ? b.createdAt - a.createdAt : a.createdAt - b.createdAt);
        saveTodos();
        renderTodos();
    };

    if (sortNewestBtn) {
        sortNewestBtn.addEventListener('click', () => sortTodos('newest'));
    }
    if (sortOldestBtn) {
        sortOldestBtn.addEventListener('click', () => sortTodos('oldest'));
    }

    // Initial render
    renderTodos();
});