const API_URL = "http://127.0.0.1:8000/api";

// Elemen halaman
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");
const authMessage = document.getElementById("authMessage");

// Periksa apakah pengguna sudah memiliki sesi login
async function redirectIfAuthenticated() {
    const token = localStorage.getItem("flipplay_token");

    if (!token) return;

    try {
        const response = await fetch(`${API_URL}/me`, {
            headers: {
                "Accept": "application/json",
                "Authorization": `Bearer ${token}`
            }
        });

        if (response.ok) {
            window.location.replace("index.html");
            return;
        }

        localStorage.removeItem("flipplay_token");
        localStorage.removeItem("flipplay_user");

    } catch (error) {
        console.error("Gagal memeriksa sesi:", error);
    }
}

redirectIfAuthenticated();

// Menampilkan pesan
function showMessage(message, type = "error") {
    if (!authMessage) return;

    authMessage.textContent = message;
    authMessage.classList.remove("hidden", "success");

    if (type === "success") {
        authMessage.classList.add("success");
    }
}

// Mengatur status tombol
function setLoading(button, loading, originalText) {
    if (!button) return;

    button.disabled = loading;
    button.textContent = loading ? "Memproses..." : originalText;
}

// LOGIN
if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        const submitButton = document.getElementById("loginSubmit");

        setLoading(submitButton, true, "Login");

        try {
            const response = await fetch(`${API_URL}/login`, {
                method: "POST",
                headers: {
                    "Accept": "application/json",
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email,
                    password
                })
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || "Email atau password salah."
                );
            }

            // Simpan token dan data user
            localStorage.setItem("flipplay_token", result.token);
            localStorage.setItem(
                "flipplay_user",
                JSON.stringify(result.user)
            );

            showMessage("Login berhasil! Mengalihkan...", "success");

            setTimeout(() => {
                window.location.href = "index.html";
            }, 700);

        } catch (error) {
            showMessage(error.message);
        } finally {
            setLoading(submitButton, false, "Login");
        }
    });
}

// REGISTER
if (registerForm) {
    registerForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const passwordConfirmation =
            document.getElementById("password_confirmation").value;

        const submitButton = document.getElementById("registerSubmit");

        if (password !== passwordConfirmation) {
            showMessage("Konfirmasi password tidak sama.");
            return;
        }

        setLoading(submitButton, true, "Buat Akun");

        try {
            const response = await fetch(`${API_URL}/register`, {
                method: "POST",
                headers: {
                    "Accept": "application/json",
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name,
                    email,
                    password,
                    password_confirmation: passwordConfirmation
                })
            });

            const result = await response.json();

            if (!response.ok) {
                const errors = result.errors
                    ? Object.values(result.errors).flat().join(" ")
                    : result.message;

                throw new Error(errors || "Registrasi gagal.");
            }

            showMessage(
                "Registrasi berhasil! Silakan login.",
                "success"
            );

            registerForm.reset();

            setTimeout(() => {
                window.location.href = "login.html";
            }, 1200);

        } catch (error) {
            showMessage(error.message);
        } finally {
            setLoading(submitButton, false, "Buat Akun");
        }
    });
}

// Tampilkan / sembunyikan password
function setupPasswordToggle(buttonId, inputId) {
    const button = document.getElementById(buttonId);
    const input = document.getElementById(inputId);

    if (!button || !input) return;

    button.addEventListener("click", () => {
        const isPassword = input.type === "password";

        input.type = isPassword ? "text" : "password";
        button.textContent = isPassword ? "Sembunyikan" : "Lihat";
    });
}

setupPasswordToggle("togglePassword", "password");

setupPasswordToggle(
    "toggleConfirmPassword",
    "password_confirmation"
);