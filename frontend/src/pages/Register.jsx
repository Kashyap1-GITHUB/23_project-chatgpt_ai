import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import api from "../api/Axios";


const Register = () => {
    const { register, handleSubmit, reset } = useForm({
        defaultValues: {
            email: "",
            firstName: "",
            lastName: "",
            password: "",
        },
    })

    const navigate = useNavigate();

    const onSubmit = async ({ email, firstName, lastName, password }) => {
        try {
            const response = await api.post("auth/ragister", {
                email,
                password,
                fullname: {
                    firstname: firstName,
                    lastname: lastName,
                },
            });
            console.log("Response:", response.data);
            navigate("/login");
            reset()
        } catch (error) {
            console.log(error);
        }
    }

    return (
        <main className="auth-page">
            <section className="auth-card" aria-labelledby="register-title">
                <button
                    className="auth-close-button"
                    type="button"
                    onClick={() => navigate("/")}
                    aria-label="Close registration"
                >
                    ×
                </button>
                <h1 id="register-title">Create your account</h1>
                <p>Enter your details to get started.</p>
                <form className="auth-form" onSubmit={handleSubmit(onSubmit)}>
                    <div className="form-field">
                        <label htmlFor="register-email">Email</label>
                        <input
                            id="register-email"
                            type="email"
                            placeholder="Enter your email"
                            {...register("email", { required: true })}
                        />
                    </div>
                    <div className="form-field">
                        <label htmlFor="register-first-name">First Name</label>
                        <input
                            id="register-first-name"
                            type="text"
                            placeholder="Enter your first name"
                            {...register("firstName", { required: true })}
                        />
                    </div>
                    <div className="form-field">
                        <label htmlFor="register-last-name">Last Name</label>
                        <input
                            id="register-last-name"
                            type="text"
                            placeholder="Enter your last name"
                            {...register("lastName", { required: true })}
                        />
                    </div>
                    <div className="form-field">
                        <label htmlFor="register-password">Password</label>
                        <input
                            id="register-password"
                            type="password"
                            placeholder="Create a password"
                            {...register("password", { required: true })}
                        />
                    </div>
                    <button type="submit">Register</button>
                </form>
                <Link className="auth-switch" to="/login">
                    Already have an account? Log in
                </Link>
            </section>
        </main>
    )
}

export default Register
