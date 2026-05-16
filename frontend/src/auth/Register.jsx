import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { loginSession } from "@/services/sessionStorage";
import { toast } from "sonner";

function Register() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const onSubmit = (e) => {
    e.preventDefault();
    if (!name || !email || !password) {
      toast("Complete all fields");
      return;
    }
    loginSession({ name, email });
    toast("Account created");
    navigate("/dashboard");
  };

  return (
    <div className="mx-auto mt-10 max-w-md px-4">
      <form className="glass-panel space-y-4 p-6" onSubmit={onSubmit}>
        <h1 className="text-2xl font-semibold">Create account</h1>
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" />
        <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" type="email" />
        <Input value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" type="password" />
        <Button className="w-full">Create account</Button>
        <p className="text-sm text-muted-foreground">
          Already have an account? <Link to="/auth/login">Sign in</Link>
        </p>
      </form>
    </div>
  );
}

export default Register;
