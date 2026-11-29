import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import api from "../api/Axios";


const Login = () => {
    const { register, handleSubmit } = useForm({
        defaultValues: {
            email: "",
            password: "",
        },
    })

    const navigate = useNavigate();

    const onSubmit = async (formData) => {
        void formData

        console.log("Form submitted:", formData)
        try {
            const response = await api.post("auth/login", formData);
            console.log("Response:", response.data);
            navigate("/");
        } catch (error) {
            console.log(error);
        }
    }


    return (
        <main className="auth-page">
            <section className="auth-card" aria-labelledby="login-title">
                <button
                    className="auth-close-button"
                    type="button"
                    onClick={() => navigate("/")}
                    aria-label="Close login"
                >
                    ×
                </button>
                <h1 id="login-title">Login</h1>
                <p>Sign in to continue to your account.</p>
                <form className="auth-form" onSubmit={handleSubmit(onSubmit)}>
                    <div className="form-field">
                        <label htmlFor="login-email">Email</label>
                        <input
                            id="login-email"
                            type="email"
                            placeholder="Enter your email"
                            {...register("email", { required: true })}
                        />
                    </div>
                    <div className="form-field">
                        <label htmlFor="login-password">Password</label>
                        <input
                            id="login-password"
                            type="password"
                            placeholder="Enter your password"
                            {...register("password", { required: true })}
                        />
                    </div>
                    <button type="submit">Login</button>
                </form>
                <Link className="auth-switch" to="/register">
                    Create an account
                </Link>
            </section>
        </main>
    )
}

export default Login
