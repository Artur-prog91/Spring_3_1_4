class AdminApp {
    constructor() {
        this.baseUrl = '/admin';
        this.currentUser = null;
        this.users = [];
        this.roles = [];
        this.init();
    }

    async init() {
        await this.loadCurrentUser();
        await this.loadRoles();
        await this.loadUsers();
        this.setupEventListeners();
        this.setupNavigation();
        this.setupModalHandlers();
    }

    // Загрузка текущего пользователя
    async loadCurrentUser() {
        try {
            const response = await fetch(`${this.baseUrl}/current-user`);
            if (response.ok) {
                this.currentUser = await response.json();
                this.displayCurrentUserInfo();
                this.displayUserContent();
            } else if (response.status === 401) {
                window.location.href = '/login';
            }
        } catch (error) {
            console.error('Error loading current user:', error);
            window.location.href = '/login';
        }
    }

    // Загрузка всех пользователей
    async loadUsers() {
        try {
            const response = await fetch(`${this.baseUrl}/users`);
            if (response.ok) {
                this.users = await response.json();
                this.renderUsersTable();
            } else {
                throw new Error('Failed to load users');
            }
        } catch (error) {
            console.error('Error loading users:', error);
            this.showNotification('Error loading users', 'danger');
        }
    }

    // Загрузка ролей
    async loadRoles() {
        try {
            const response = await fetch(`${this.baseUrl}/roles`);
            if (response.ok) {
                this.roles = await response.json();
                this.populateRoleSelects();
            }
        } catch (error) {
            console.error('Error loading roles:', error);
        }
    }

    // Заполнение select'ов ролями
    populateRoleSelects() {
        const rolesSelect = document.getElementById('rolesSelect');
        const editRolesSelect = document.getElementById('editRolesSelect');

        // Очищаем существующие options
        rolesSelect.innerHTML = '';
        editRolesSelect.innerHTML = '';

        // Добавляем роли в select
        this.roles.forEach(role => {
            const option = document.createElement('option');
            option.value = role.role; // Используем role.role (например, "ROLE_ADMIN")
            option.textContent = this.formatRoleName(role.role);

            rolesSelect.appendChild(option.cloneNode(true));
            editRolesSelect.appendChild(option.cloneNode(true));
        });
    }

    // Форматирование названия роли
    formatRoleName(roleName) {
        return roleName.replace('ROLE_', '');
    }

    // Отображение информации о текущем пользователе
    displayCurrentUserInfo() {
        if (this.currentUser) {
            const roles = this.formatRoles(this.currentUser.roles);

            document.getElementById('currentUserInfo').innerHTML = `
                ${this.currentUser.email}
                <span class="fw-light">with roles: ${roles}</span>
            `;
        }
    }

    // Отрисовка таблицы пользователей
    renderUsersTable() {
        const tbody = document.getElementById('usersTableBody');
        tbody.innerHTML = '';

        if (this.users.length === 0) {
            tbody.innerHTML = '<tr><td colspan="8" class="text-center">No users found</td></tr>';
            return;
        }

        this.users.forEach(user => {
            const roles = this.formatRoles(user.roles);

            const row = `
            <tr>
                <td>${user.id}</td>
                <td>${user.name || '-'}</td>
                <td>${user.surname || '-'}</td>
                <td>${user.age || '-'}</td>
                <td>${user.email || '-'}</td>
                <td>${roles}</td>
                <td>
                    <button class="btn btn-edit btn-sm" onclick="adminApp.openEditModal(${user.id})" >
                        Edit
                    </button>
                </td>
                <td>
                    <button class="btn btn-delete btn-sm" onclick="adminApp.openDeleteModal(${user.id})">
                        Delete
                    </button>
                </td>
            </tr>
        `;
            tbody.innerHTML += row;
        });
    }

    // Форматирование ролей для отображения
    formatRoles(roles) {
        if (!roles || roles.length === 0) return 'No roles';
        return roles.map(role => this.formatRoleName(role.role)).join(', ');
    }

    // Открытие модального окна редактирования
    async openEditModal(userId) {
        try {
            const user = this.users.find(u => u.id === userId);
            if (!user) {
                this.showNotification('User not found', 'danger');
                return;
            }

            // Заполняем форму данными пользователя
            document.getElementById('editUserId').value = user.id;
            document.getElementById('editUserDisplayId').value = user.id;
            document.getElementById('editUserName').value = user.name || '';
            document.getElementById('editUserSurname').value = user.surname || '';
            document.getElementById('editUserAge').value = user.age || '';
            document.getElementById('editUserEmail').value = user.email || '';

            // Выбираем роли пользователя
            const rolesSelect = document.getElementById('editRolesSelect');
            Array.from(rolesSelect.options).forEach(option => {
                option.selected = user.roles && user.roles.some(role =>
                    role.role === option.value
                );
            });

            // Показываем модальное окно
            const modal = new bootstrap.Modal(document.getElementById('editUserModal'));
            modal.show();
        } catch (error) {
            console.error('Error opening edit modal:', error);
            this.showNotification('Error opening edit form', 'danger');
        }
    }

    // Добавление пользователя
    async addUser(event) {
        event.preventDefault();

        const formData = new FormData(event.target);
        const userData = {
            name: formData.get('name'),
            surname: formData.get('surname'),
            age: parseInt(formData.get('age')),
            email: formData.get('email'),
            password: formData.get('password'),
            roles: Array.from(formData.getAll('roles')).map(role => ({ role }))
        };

        try {
            const response = await fetch(`${this.baseUrl}/users`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(userData)
            });

            if (response.ok) {
                const newUser = await response.json();
                //this.showNotification(`User ${newUser.name} ${newUser.surname} added successfully`, 'success');
                event.target.reset();
                await this.loadUsers();

                // Переключаемся на вкладку с пользователями
                const usersTab = new bootstrap.Tab(document.getElementById('nav-users-tab'));
                usersTab.show();
            } else {
                const error = await response.text();
                throw new Error(error || 'Failed to add user');
            }
        } catch (error) {
            console.error('Error adding user:', error);
            this.showNotification('Error adding user: ' + error.message, 'danger');
        }
    }

    // Обновление пользователя
    async updateUser(event) {
        event.preventDefault();

        const formData = new FormData(event.target);
        const userId = formData.get('id');
        const userData = {
            name: formData.get('name'),
            surname: formData.get('surname'),
            age: parseInt(formData.get('age')),
            email: formData.get('email'),
            roles: Array.from(formData.getAll('roles')).map(role => ({ role }))
        };

        // Добавляем пароль только если он указан
        const password = formData.get('password');
        if (password) {
            userData.password = password;
        }

        try {
            const response = await fetch(`${this.baseUrl}/users/${userId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(userData)
            });

            if (response.ok) {
                const updatedUser = await response.json();
                //this.showNotification(`User ${updatedUser.name} ${updatedUser.surname} updated successfully`, 'success');
                await this.loadUsers();

                // Закрываем модальное окно
                const modal = bootstrap.Modal.getInstance(document.getElementById('editUserModal'));
                modal.hide();
            } else {
                const error = await response.text();
                throw new Error(error || 'Failed to update user');
            }
        } catch (error) {
            console.error('Error updating user:', error);
            this.showNotification('Error updating user: ' + error.message, 'danger');
        }
    }

    // Открытие модального окна удаления
    async openDeleteModal(userId) {
        try {
            const user = this.users.find(u => u.id === userId);
            if (!user) {
                return;
            }

            // Заполняем форму данными пользователя
            document.getElementById('deleteUserId').value = user.id;
            document.getElementById('deleteUserDisplayId').value = user.id;
            document.getElementById('deleteUserName').value = user.name || '';
            document.getElementById('deleteUserSurname').value = user.surname || '';
            document.getElementById('deleteUserAge').value = user.age || '';
            document.getElementById('deleteUserEmail').value = user.email || '';
            document.getElementById('deleteUserRoles').value = this.formatRoles(user.roles);

            // Показываем модальное окно
            const modal = new bootstrap.Modal(document.getElementById('deleteUserModal'));
            modal.show();
        } catch (error) {
            console.error('Error opening delete modal:', error);
        }
    }

// Удаление пользователя (после подтверждения)
    async deleteUser(event) {
        event.preventDefault();

        const userId = document.getElementById('deleteUserId').value;

        try {
            const response = await fetch(`${this.baseUrl}/users/${userId}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                await this.loadUsers();

                // Закрываем модальное окно
                const modal = bootstrap.Modal.getInstance(document.getElementById('deleteUserModal'));
                modal.hide();
            } else {
                const error = await response.text();
                throw new Error(error || 'Failed to delete user');
            }
        } catch (error) {
            console.error('Error deleting user:', error);
        }
    }

    // Настройка обработчиков событий
    setupEventListeners() {
        document.getElementById('addUserForm').addEventListener('submit', (e) => this.addUser(e));
        document.getElementById('editUserForm').addEventListener('submit', (e) => this.updateUser(e));
        document.getElementById('deleteUserForm').addEventListener('submit', (e) => this.deleteUser(e));
    }

    // Настройка навигации
    setupNavigation() {
        const sideNavLinks = document.querySelectorAll('#sideNav .nav-link');
        const contentSections = document.querySelectorAll('.content-section');

        sideNavLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();

                // Обновляем активное состояние
                sideNavLinks.forEach(l => l.classList.remove('active'));
                link.classList.add('active');

                // Показываем/скрываем контент
                const targetContent = link.getAttribute('data-content');
                contentSections.forEach(section => {
                    section.style.display = section.id === targetContent ? 'block' : 'none';
                });
            });
        });
    }

    // Настройка обработчиков модальных окон
    setupModalHandlers() {
        // Сброс формы при закрытии модального окна редактирования
        const editModal = document.getElementById('editUserModal');
        editModal.addEventListener('hidden.bs.modal', () => {
            document.getElementById('editUserForm').reset();
        });
        // Сброс формы при закрытии модального окна удаления
        const deleteModal = document.getElementById('deleteUserModal');
        deleteModal.addEventListener('hidden.bs.modal', () => {
            document.getElementById('deleteUserForm').reset();
        });
    }

    // Отображение контента пользователя
    displayUserContent() {
        const tbody = document.getElementById('currentUserTableBody');
        if (this.currentUser) {
            const roles = this.formatRoles(this.currentUser.roles);

            tbody.innerHTML = `
                <tr>
                    <td>${this.currentUser.id}</td>
                    <td>${this.currentUser.name || '-'}</td>
                    <td>${this.currentUser.surname || '-'}</td>
                    <td>${this.currentUser.age || '-'}</td>
                    <td>${this.currentUser.email || '-'}</td>
                    <td>${roles}</td>
                </tr>
            `;
        }
    }

    // Показать уведомление
    showNotification(message, type = 'info') {
        const toast = new bootstrap.Toast(document.getElementById('notificationToast'));
        const titleEl = document.getElementById('toastTitle');
        const messageEl = document.getElementById('toastMessage');

        // Устанавливаем стили в зависимости от типа
        const toastEl = document.getElementById('notificationToast');
        const bgClass = {
            success: 'bg-success text-white',
            danger: 'bg-danger text-white',
            warning: 'bg-warning',
            info: 'bg-info text-white'
        }[type] || 'bg-info text-white';

        toastEl.className = `toast ${bgClass}`;
        titleEl.textContent = type.charAt(0).toUpperCase() + type.slice(1);
        messageEl.textContent = message;

        toast.show();
    }
}

// Инициализация приложения
const adminApp = new AdminApp();