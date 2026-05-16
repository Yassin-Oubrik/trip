import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { loginSession } from "@/services/sessionStorage";

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const onSubmit = (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast("Enter email and password");
      return;
    }
    loginSession({ email });
    toast("Welcome back");
    navigate("/dashboard");
  };

  return (
    <div className="mx-auto mt-10 max-w-md px-4">
      <form className="glass-panel space-y-4 p-6" onSubmit={onSubmit}>
        <h1 className="text-2xl font-semibold">Sign in</h1>
        <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" type="email" />
        <Input value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" type="password" />
        <Button className="w-full">Continue</Button>
        <div className="flex justify-between text-sm text-muted-foreground">
          <Link to="/auth/register">Create account</Link>
          <Link to="/auth/forgot-password">Forgot password?</Link>
        </div>
      </form>
    </div>
  );
}

export default Login;
