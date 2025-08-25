/**
 * Maneja la autenticación, registro e inicio de sesión
 * Script creado desde cero para evitar problemas de redirección
 */
document.addEventListener('DOMContentLoaded', function() {
    console.log("Sistema de autenticación cargado");
    
    // Limpiar mensajes cuando el usuario empiece a escribir
    function clearMessages() {
        const registerMessage = document.getElementById('registerMessage');
        const loginMessage = document.getElementById('loginMessage');
        if (registerMessage) registerMessage.textContent = '';
        if (loginMessage) loginMessage.textContent = '';
    }
    
    // Agregar eventos para limpiar mensajes
    const inputs = document.querySelectorAll('input, select');
    inputs.forEach(input => {
        input.addEventListener('input', clearMessages);
        input.addEventListener('focus', clearMessages);
    });
    
    // Usuarios por defecto - siempre disponibles
    const DEFAULT_USERS = [
        { id: "admin-01", email: "admin@superburguer.com", password: "admin", role: "admin" },
        { id: "vendedor-01", email: "vendedor@superburguer.com", password: "vendedor", role: "vendedor" },
        { id: "cliente-01", email: "cliente@superburguer.com", password: "cliente", role: "cliente" }
    ];
    
    // Sistema de gestión de usuarios
    const UserManager = {
        // Obtener todos los usuarios (default + guardados)
        getAll: function() {
            try {
                const storedUsers = JSON.parse(localStorage.getItem('users') || '[]');
                
                // Combinar usuarios por defecto con guardados, evitando duplicados
                const allUsers = [...DEFAULT_USERS];
                const existingEmails = new Set(allUsers.map(u => u.email.toLowerCase()));
                
                // Añadir solo usuarios guardados que no sean por defecto
                storedUsers.forEach(user => {
                    if (!existingEmails.has(user.email.toLowerCase())) {
                        allUsers.push(user);
                    }
                });
                
                return allUsers;
            } catch (error) {
                console.error("Error al cargar usuarios:", error);
                return DEFAULT_USERS; // En caso de error, devolver solo los usuarios por defecto
            }
        },
        
        // Buscar usuario por email y contraseña
        findByCredentials: function(email, password) {
            const normalizedEmail = email.toLowerCase().trim();
            return this.getAll().find(user => 
                user.email.toLowerCase() === normalizedEmail && 
                user.password === password
            );
        },
        
        // Verificar si existe un email
        emailExists: function(email) {
            const normalizedEmail = email.toLowerCase().trim();
            return this.getAll().some(user => user.email.toLowerCase() === normalizedEmail);
        },
        
        // Guardar nuevo usuario
        saveNew: function(userData) {
            try {
                // Asegurar datos normalizados
                const newUser = {
                    id: `user-${Date.now()}`,
                    email: userData.email.toLowerCase().trim(),
                    password: userData.password,
                    role: userData.role.toLowerCase().trim()
                };
                
                // Obtener usuarios guardados y añadir el nuevo
                const storedUsers = JSON.parse(localStorage.getItem('users') || '[]');
                storedUsers.push(newUser);
                localStorage.setItem('users', JSON.stringify(storedUsers));
                return true;
            } catch (error) {
                console.error("Error al guardar usuario:", error);
                return false;
            }
        }
    };
    
    // Gestión de sesión
    const SessionManager = {
        // Establecer sesión activa
        start: function(user) {
            const sessionData = {
                id: user.id,
                email: user.email.toLowerCase(),
                role: user.role.toLowerCase()
            };
            
            localStorage.setItem('user', JSON.stringify(sessionData));
            return sessionData;
        },
        
        // Terminar sesión
        end: function() {
            localStorage.removeItem('user');
        },
        
        // Obtener sesión actual
        getCurrent: function() {
            try {
                return JSON.parse(localStorage.getItem('user'));
            } catch (error) {
                return null;
            }
        }
    };
    
    // FORMULARIO DE REGISTRO
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            console.log("Formulario de registro enviado");
            
            // Obtener y validar campos
            const email = document.getElementById('regEmail').value.trim();
            const password = document.getElementById('regPassword').value.trim();
            const role = document.getElementById('regRole').value.trim();
            const messageEl = document.getElementById('registerMessage');
            
            console.log("Datos de registro:", { email, password: "***", role });
            
            // Validaciones básicas
            if (!email || !password || !role) {
                console.log("Error: Campos vacíos");
                messageEl.textContent = "Todos los campos son obligatorios";
                messageEl.className = "form-message error";
                return false;
            }
            
            if (UserManager.emailExists(email)) {
                console.log("Error: Email ya existe");
                messageEl.textContent = "Este email ya está registrado";
                messageEl.className = "form-message error";
                return false;
            }
            
            // Registrar nuevo usuario
            const success = UserManager.saveNew({ email, password, role });
            
            if (success) {
                console.log("Registro exitoso");
                messageEl.textContent = "¡Registro exitoso! Ahora puedes iniciar sesión";
                messageEl.className = "form-message success";
                registerForm.reset();
            } else {
                console.log("Error en registro");
                messageEl.textContent = "Error al registrar. Inténtalo de nuevo";
                messageEl.className = "form-message error";
            }
            
            return false;
        });
    }
    
    // FORMULARIO DE LOGIN
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            console.log("Formulario de login enviado");
            
            // Obtener y validar campos
            const email = document.getElementById('loginEmail').value.trim();
            const password = document.getElementById('loginPassword').value.trim();
            const messageEl = document.getElementById('loginMessage');
            
            console.log("Datos de login:", { email, password: "***" });
            
            if (!email || !password) {
                console.log("Error: Campos vacíos");
                messageEl.textContent = "Ingresa tu email y contraseña";
                messageEl.className = "form-message error";
                return false;
            }
            
            // Verificar credenciales
            const user = UserManager.findByCredentials(email, password);
            console.log("Usuario encontrado:", user ? { email: user.email, role: user.role } : "No encontrado");
            
            if (!user) {
                console.log("Error: Credenciales incorrectas");
                messageEl.textContent = "Credenciales incorrectas";
                messageEl.className = "form-message error";
                return false;
            }
            
            // Iniciar sesión
            const session = SessionManager.start(user);
            console.log("Sesión iniciada:", session);
            
            // REDIRECCIÓN MODIFICADA PARA CLIENTES
            try {
                console.log("Intentando redireccionar a:", user.role);
                if (user.role === 'admin') {
                    window.location.href = 'admin.html';
                } 
                else if (user.role === 'vendedor') {
                    window.location.href = 'vendedor.html';
                } 
                else if (user.role === 'cliente') {
                    console.log("Redirigiendo a client.html (nueva página)");
                    // Usar la nueva página para clientes
                    window.location.href = 'client.html';
                } 
                else {
                    messageEl.textContent = `Rol no reconocido: ${user.role}`;
                    messageEl.className = "form-message error";
                }
            } catch (error) {
                console.error("Error en redirección:", error);
                messageEl.textContent = "Error al redireccionar. Intente nuevamente.";
                messageEl.className = "form-message error";
            }
            
            return false;
        });
    }
    
    // BOTÓN DE CERRAR SESIÓN (para cualquier página que tenga este botón)
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
            SessionManager.end();
            window.location.href = 'index.html';
        });
    }
});