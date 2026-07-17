(function () {
  const STORAGE_KEY = 'todo-app-items';
  let todos = loadTodos();
  let currentFilter = 'all';

  const listEl = document.getElementById('todo-list');
  const inputEl = document.getElementById('todo-input');
  const addBtn = document.getElementById('add-btn');
  const emptyState = document.getElementById('empty-state');
  const countLabel = document.getElementById('count-label');
  const clearCompletedBtn = document.getElementById('clear-completed');
  const filterBtns = document.querySelectorAll('.filter-btn');

  function loadTodos() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function saveTodos() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }

  function genId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function addTodo(text) {
    const trimmed = text.trim();
    if (!trimmed) return;
    todos.unshift({ id: genId(), text: trimmed, done: false, createdAt: Date.now() });
    saveTodos();
    render();
  }

  function deleteTodo(id) {
    todos = todos.filter(t => t.id !== id);
    saveTodos();
    render();
  }

  function toggleTodo(id) {
    const t = todos.find(t => t.id === id);
    if (t) {
      t.done = !t.done;
      saveTodos();
      render();
    }
  }

  function editTodo(id, newText) {
    const trimmed = newText.trim();
    const t = todos.find(t => t.id === id);
    if (!t) return;
    if (!trimmed) {
      deleteTodo(id);
      return;
    }
    t.text = trimmed;
    saveTodos();
    render();
  }

  function clearCompleted() {
    todos = todos.filter(t => !t.done);
    saveTodos();
    render();
  }

  function getFiltered() {
    if (currentFilter === 'active') return todos.filter(t => !t.done);
    if (currentFilter === 'done') return todos.filter(t => t.done);
    return todos;
  }

  function render() {
    const filtered = getFiltered();
    listEl.innerHTML = '';

    filtered.forEach(todo => {
      const li = document.createElement('li');
      li.className = 'todo-item' + (todo.done ? ' done' : '');
      li.dataset.id = todo.id;

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = todo.done;
      checkbox.addEventListener('change', () => toggleTodo(todo.id));

      const textSpan = document.createElement('span');
      textSpan.className = 'todo-text';
      textSpan.textContent = todo.text;
      textSpan.title = 'クリックして編集';
      textSpan.addEventListener('click', () => startEdit(li, todo));

      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'icon-btn';
      deleteBtn.textContent = '✕';
      deleteBtn.setAttribute('aria-label', '削除');
      deleteBtn.addEventListener('click', () => deleteTodo(todo.id));

      li.appendChild(checkbox);
      li.appendChild(textSpan);
      li.appendChild(deleteBtn);
      listEl.appendChild(li);
    });

    emptyState.style.display = filtered.length === 0 ? 'block' : 'none';

    const activeCount = todos.filter(t => !t.done).length;
    countLabel.textContent = todos.length === 0
      ? '0件のタスク'
      : `${activeCount}件の未完了 / 全${todos.length}件`;
  }

  function startEdit(li, todo) {
    const existingSpan = li.querySelector('.todo-text');
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'todo-text-input';
    input.value = todo.text;
    input.maxLength = 200;
    li.replaceChild(input, existingSpan);
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);

    let finished = false;
    function finishEdit() {
      if (finished) return;
      finished = true;
      editTodo(todo.id, input.value);
    }

    input.addEventListener('blur', finishEdit);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        input.blur();
      } else if (e.key === 'Escape') {
        finished = true;
        render();
      }
    });
  }

  addBtn.addEventListener('click', () => {
    addTodo(inputEl.value);
    inputEl.value = '';
    inputEl.focus();
  });

  inputEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      addTodo(inputEl.value);
      inputEl.value = '';
    }
  });

  clearCompletedBtn.addEventListener('click', clearCompleted);

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.filter;
      render();
    });
  });

  render();
})();
