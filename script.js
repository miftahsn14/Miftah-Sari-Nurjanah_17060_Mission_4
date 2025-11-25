document.addEventListener('DOMContentLoaded', () => {
    const tabTodoBtn = document.getElementById('tab-todo');
    const tabDoneBtn = document.getElementById('tab-done');
    const taskListEl = document.getElementById('task-list');
    
    const addTaskBtn = document.getElementById('add-task-btn'); 
    
    const emptyStateEl = document.getElementById('empty-state');
    const taskModalEl = document.getElementById('taskModal');
    const taskModal = new bootstrap.Modal(taskModalEl);
    const modalTitle = document.getElementById('taskModalLabel');
    const taskInputEl = document.getElementById('task-input');
    const taskPriorityEl = document.getElementById('task-priority');
    const taskDeadlineEl = document.getElementById('task-deadline');
    const saveTaskBtn = document.getElementById('save-task-btn');
    const deleteAllBtn = document.getElementById('delete-all-btn');

    let currentTab = 'todo';
    let tasksData = [];
    let editingTaskId = null;

    const isTaskOverdue = (task) => {
        if (task.completed || !task.deadline) return false;
        
        const today = new Date();
        today.setHours(0, 0, 0, 0); 

        const deadlineDate = new Date(task.deadline);
        deadlineDate.setHours(0, 0, 0, 0);

        return deadlineDate < today;
    };

    const getPriorityOrder = (task) => {
        if (isTaskOverdue(task)) return 4;
        if (task.priority === 'High') return 3;
        if (task.priority === 'Medium') return 2;
        return 1;
    };

    function renderTasks() {
        taskListEl.innerHTML = '';
        const filteredTasks = tasksData.filter(task =>
            currentTab === 'todo' ? !task.completed : task.completed
        );

        if (currentTab === 'todo') {
            filteredTasks.sort((a, b) => getPriorityOrder(b) - getPriorityOrder(a));
        }
        
        if (filteredTasks.length === 0) {
            emptyStateEl.textContent = currentTab === 'todo' ?
                'Yey! Tidak ada tugas yang tertunda.' :
                'Tidak ada tugas yang sudah diselesaikan.';
            emptyStateEl.classList.remove('d-none');
        } else {
            emptyStateEl.classList.add('d-none');
        }
        
        deleteAllBtn.style.display = filteredTasks.length > 0 ? 'block' : 'none';

        filteredTasks.forEach(task => {
            const isOverdue = isTaskOverdue(task);

            const li = document.createElement('li');
            li.classList.add('task-item', 'card', 'mb-2');
            if (task.completed) li.classList.add('completed');
            if (isOverdue) li.classList.add('overdue');
            
            li.dataset.id = task.id;
            li.dataset.priority = task.priority;

            let priorityIcon;
            let priorityColorClass;

            if (isOverdue) {
                priorityIcon = '<i class="fas fa-exclamation-triangle me-1"></i>';
                priorityColorClass = 'text-brown';
            } else if (task.priority === 'High') {
                priorityIcon = '<i class="fas fa-arrow-up me-1"></i>';
                priorityColorClass = 'text-danger';
            } else if (task.priority === 'Medium') {
                priorityIcon = '<i class="fas fa-grip-lines me-1"></i>';
                priorityColorClass = 'text-warning';
            } else {
                priorityIcon = '<i class="fas fa-arrow-down me-1"></i>';
                priorityColorClass = 'text-success';
            }

            const deadlineText = task.deadline ? 
                `Deadline: ${new Date(task.deadline).toLocaleDateString('id-ID', {day: 'numeric', month: 'short'})}` : 
                'Tanpa Deadline';

            const priorityText = isOverdue ? 'OVERDUE' : task.priority.toUpperCase();
            
            li.innerHTML = `
                <div class="card-body p-3">
                    <div class="d-flex justify-content-between align-items-start">
                        <div class="task-info">
                            <input type="checkbox" id="task-${task.id}" class="task-checkbox form-check-input" ${task.completed ? 'checked' : ''}>
                            <label for="task-${task.id}" class="task-text ms-2">${task.text}</label>
                        </div>
                        <div class="task-actions flex-shrink-0">
                            <button data-action="edit" class="btn btn-sm btn-primary" title="Edit Tugas">✏️Edit</button>
                            <button data-action="delete" class="btn btn-sm btn-danger" title="Hapus Tugas">❌Hapus</button>
                        </div>
                    </div>
                    <div class="task-meta mt-2 pt-2">
                        <span>${priorityIcon} <span class="${priorityColorClass}">${priorityText}</span></span>
                        <span><i class="fas fa-calendar-alt me-1"></i>${deadlineText}</span>
                        <span class="ms-auto ps-3"><i class="fas fa-clock me-1"></i>Dibuat: ${new Date(task.createdAt).toLocaleDateString('id-ID')}</span>
                    </div>
                </div>
            `;
            taskListEl.appendChild(li);

            li.querySelector('.task-checkbox').addEventListener('change', toggleTaskCompletion);
        });
    }

    function openAddTaskModal() {
        editingTaskId = null;
        modalTitle.innerHTML = '<i class="fas fa-clipboard-list me-2"></i>Tambah Tugas Baru';
        taskInputEl.value = '';
        taskPriorityEl.value = 'Medium';
        taskDeadlineEl.value = '';
        taskModal.show();
    }

    tabTodoBtn.addEventListener('click', () => changeTab('todo'));
    tabDoneBtn.addEventListener('click', () => changeTab('done'));

    function changeTab(tab) {
        currentTab = tab;
        tabTodoBtn.classList.toggle('active', tab === 'todo');
        tabDoneBtn.classList.toggle('active', tab === 'done');
        renderTasks();
    }
    
    addTaskBtn.addEventListener('click', openAddTaskModal); 

    saveTaskBtn.addEventListener('click', () => {
        const taskText = taskInputEl.value.trim();
        const taskPriority = taskPriorityEl.value;
        const taskDeadline = taskDeadlineEl.value;

        if (!taskText) {
            alert("Deskripsi tugas tidak boleh kosong!");
            return;
        }

        if (editingTaskId) {
            const taskIndex = tasksData.findIndex(t => t.id === editingTaskId);
            if (taskIndex !== -1) {
                tasksData[taskIndex].text = taskText;
                tasksData[taskIndex].priority = taskPriority;
                tasksData[taskIndex].deadline = taskDeadline;
            }
        } else {
            const newTask = {
                id: Date.now(),
                text: taskText,
                priority: taskPriority,
                deadline: taskDeadline,
                completed: false,
                createdAt: new Date().toISOString().split('T')[0]
            };
            tasksData.push(newTask);
        }

        taskModal.hide();
        renderTasks();
    });

    function toggleTaskCompletion(event) {
        const li = event.target.closest('.task-item');
        const taskId = Number(li.dataset.id);

        const taskIndex = tasksData.findIndex(t => t.id === taskId);
        if (taskIndex !== -1) {
            const isChecked = event.target.checked;
            tasksData[taskIndex].completed = isChecked;
            li.classList.toggle('completed', isChecked);
            
            setTimeout(renderTasks, 300);
        }
    }

    taskListEl.addEventListener('click', (event) => {
        const li = event.target.closest('.task-item');
        if (!li) return;
        const taskId = Number(li.dataset.id);

        if (event.target.closest('[data-action="delete"]')) {
            if (confirm('Anda yakin ingin menghapus tugas ini?')) {
                tasksData = tasksData.filter(t => t.id !== taskId);
                renderTasks();
            }
            return;
        }

        if (event.target.closest('[data-action="edit"]')) {
            const taskToEdit = tasksData.find(t => t.id === taskId);
            if (taskToEdit) {
                editingTaskId = taskId;
                modalTitle.innerHTML = '<i class="fas fa-edit me-2"></i>Edit Tugas';
                taskInputEl.value = taskToEdit.text;
                taskPriorityEl.value = taskToEdit.priority;
                taskDeadlineEl.value = taskToEdit.deadline;
                taskModal.show();
            }
            return;
        }
    });

    deleteAllBtn.addEventListener('click', () => {
        if (confirm(`Anda yakin ingin menghapus SEMUA tugas di tab ${currentTab === 'todo' ? 'TO DO' : 'DONE'} ini?`)) {
            tasksData = tasksData.filter(task =>
                currentTab === 'todo' ? task.completed : !task.completed
            );
            renderTasks();
        }
    });

    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayString = yesterday.toISOString().split('T')[0];

    tasksData.push({ id: 1, text: 'Implementasi Logika Bisnis', priority: 'High', deadline: today, completed: false, createdAt: yesterdayString });
    tasksData.push({ id: 2, text: 'Perbaiki Bug', priority: 'Medium', deadline: '2025-12-05', completed: false, createdAt: yesterdayString });
    tasksData.push({ id: 3, text: 'Code Review', priority: 'Low', deadline: '', completed: false, createdAt: yesterdayString });
    tasksData.push({ id: 4, text: 'Monitoring Sistem', priority: 'High', deadline: '', completed: true, createdAt: yesterdayString });
    
    renderTasks();
});