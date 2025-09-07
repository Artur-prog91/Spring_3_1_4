class UserApp {
    constructor() {
        this.baseUrl = '/user';
        this.currentUser = null;
        this.init();
    }

    async init() {
        await this.loadCurrentUser();
        this.displayUserInfo();
    }

    async loadCurrentUser() {
        try {
            const response = await fetch(`${this.baseUrl}/current`, {
                credentials: 'include'
            });

            if (response.ok) {
                this.currentUser = await response.json();
                this.displayUserInfo();
            } else if (response.status === 401 || response.status === 403) {
                window.location.href = '/login';
            } else {
                throw new Error('Failed to load user data');
            }
        } catch (error) {
            console.error('Error loading current user:', error);
            this.showError('Error loading user information');
        }
    }

    displayUserInfo() {
        if (this.currentUser) {
            // Display in navbar
            const roles = this.formatRoles(this.currentUser.roles);
            document.getElementById('currentUserInfo').innerHTML = `
                ${this.currentUser.email}
                <span class="fw-light">with roles: ${roles}</span>
            `;

            // Display in table
            const tbody = document.getElementById('userTableBody');
            const rolesFormatted = this.formatRoles(this.currentUser.roles);

            tbody.innerHTML = `
                <tr>
                    <td>${this.currentUser.id}</td>
                    <td>${this.currentUser.name || '-'}</td>
                    <td>${this.currentUser.surname || '-'}</td>
                    <td>${this.currentUser.age || '-'}</td>
                    <td>${this.currentUser.email || '-'}</td>
                    <td>${rolesFormatted}</td>
                </tr>
            `;
        }
    }

    formatRoles(roles) {
        if (!roles || roles.length === 0) return 'No roles';
        return roles.map(role => this.formatRoleName(role.role)).join(', ');
    }

    formatRoleName(roleName) {
        return roleName.replace('ROLE_', '');
    }

    showError(message) {
        const tbody = document.getElementById('userTableBody');
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-danger">
                    ${message}
                </td>
            </tr>
        `;
    }
}

// Initialize the application
const userApp = new UserApp();