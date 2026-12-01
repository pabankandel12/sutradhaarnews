import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { AuthForm } from "@/components/auth-form";

export default function LoginPage() { return <><Header /><main id="main-content" className="auth-page"><AuthForm mode="login" /></main><Footer /></>; }
