document.addEventListener('DOMContentLoaded', () => {
    // State
    let tasks = JSON.parse(localStorage.getItem('nextask_data')) || [];
    let currentEditId = null;

    // DOM Elements
    const taskForm = document.getElementById('task-form');
    const taskInput = document.getElementById('task-input');
    const pendingList = document.getElementById('pending-list');
    const completedList = document.getElementById('completed-list');
    const pendingCount = document.getElementById('pending-count');
    const completedCount = document.getElementById('completed-count');

    // Modal Elements
    const modal = document.getElementById('edit-modal');
    const editInput = document.getElementById('edit-input');
    const cancelEditBtn = document.getElementById('cancel-edit-btn');
    const saveEditBtn = document.getElementById('save-edit-btn');

    // Initialize
    renderTasks();

    // Event Listeners
    taskForm.addEventListener('submit', handleAddTask);
    cancelEditBtn.addEventListener('click', closeModal);
    saveEditBtn.addEventListener('click', saveEdit);

    // Close modal on outside click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });

    function handleAddTask(e) {
        e.preventDefault();
        const text = taskInput.value.trim();
        if (!text) return;

        const newTask = {
            id: Date.now().toString(),
            text,
            isCompleted: false,
            createdAt: new Date().toISOString(),
            completedAt: null
        };

        tasks.push(newTask);
        saveAndRender();
        taskInput.value = '';
        taskInput.focus();
    }

    function toggleTaskStatus(id) {
        tasks = tasks.map(task => {
            if (task.id === id) {
                const isCompleted = !task.isCompleted;
                return {
                    ...task,
                    isCompleted,
                    completedAt: isCompleted ? new Date().toISOString() : null
                };
            }
            return task;
        });
        saveAndRender();
    }

    function deleteTask(id) {
        tasks = tasks.filter(task => task.id !== id);
        saveAndRender();
    }

    function openEditModal(id) {
        const task = tasks.find(t => t.id === id);
        if(!task) return;
        currentEditId = id;
        editInput.value = task.text;
        modal.classList.add('show');
        editInput.focus();
    }

    function closeModal() {
        modal.classList.remove('show');
        currentEditId = null;
        editInput.value = '';
    }

    function saveEdit() {
        if (!currentEditId) return;
        const newText = editInput.value.trim();
        if(!newText) return;

        tasks = tasks.map(task => 
            task.id === currentEditId ? { ...task, text: newText } : task
        );
        saveAndRender();
        closeModal();
    }

    function saveAndRender() {
        localStorage.setItem('nextask_data', JSON.stringify(tasks));
        renderTasks();
    }

    function formatDate(isoString) {
        const date = new Date(isoString);
        return date.toLocaleString('en-US', {
            month: 'short', day: 'numeric',
            hour: 'numeric', minute: '2-digit', hour12: true
        });
    }

    function createTaskElement(task) {
        const li = document.createElement('li');
        li.className = `task-item ${task.isCompleted ? 'completed' : ''}`;
        
        let metaHtml = `<div><i class="far fa-clock"></i> Added: ${formatDate(task.createdAt)}</div>`;
        if (task.isCompleted && task.completedAt) {
            metaHtml += `<div style="color: var(--success)"><i class="fas fa-check-circle"></i> Completed: ${formatDate(task.completedAt)}</div>`;
        }

        li.innerHTML = `
            <input type="checkbox" class="task-checkbox" ${task.isCompleted ? 'checked' : ''}>
            <div class="task-content">
                <div class="task-text">${escapeHTML(task.text)}</div>
                <div class="task-meta">${metaHtml}</div>
            </div>
            <div class="task-actions">
                <button class="action-btn edit-btn" title="Edit"><i class="fas fa-pen"></i></button>
                <button class="action-btn delete-btn" title="Delete"><i class="fas fa-trash"></i></button>
            </div>
        `;

        // Event listeners for generated elements
        const checkbox = li.querySelector('.task-checkbox');
        checkbox.addEventListener('change', () => toggleTaskStatus(task.id));

        const editBtn = li.querySelector('.edit-btn');
        editBtn.addEventListener('click', () => openEditModal(task.id));

        const deleteBtn = li.querySelector('.delete-btn');
        deleteBtn.addEventListener('click', () => deleteTask(task.id));

        return li;
    }

    function escapeHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    function renderTasks() {
        pendingList.innerHTML = '';
        completedList.innerHTML = '';
        
        const pendingTasks = tasks.filter(t => !t.isCompleted).sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
        const completedTasks = tasks.filter(t => t.isCompleted).sort((a,b) => new Date(b.completedAt) - new Date(a.completedAt));

        pendingCount.textContent = pendingTasks.length;
        completedCount.textContent = completedTasks.length;

        if(pendingTasks.length === 0) {
            pendingList.innerHTML = '<li class="task-item" style="justify-content:center;color:var(--text-muted)">No pending tasks. You are all caught up!</li>';
        } else {
            pendingTasks.forEach(task => pendingList.appendChild(createTaskElement(task)));
        }

        if(completedTasks.length === 0) {
            completedList.innerHTML = '<li class="task-item" style="justify-content:center;color:var(--text-muted)">No completed tasks yet.</li>';
        } else {
            completedTasks.forEach(task => completedList.appendChild(createTaskElement(task)));
        }
    }
});
