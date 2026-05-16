import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

function ForgotPassword() {
  const [email, setEmail] = useState("");

  const onSubmit = (e) => {
    e.preventDefault();
    if (!email) {
      toast("Enter your email");
      return;
    }
    toast("Password reset link simulation sent");
  };

  return (
    <div className="mx-auto mt-10 max-w-md px-4">
      <form className="glass-panel space-y-4 p-6" onSubmit={onSubmit}>
        <h1 className="text-2xl font-semibold">Forgot password</h1>
        <p className="text-sm text-muted-foreground">
          Frontend-ready reset flow placeholder for backend integration.
        </p>
        <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" type="email" />
        <Button className="w-full">Send reset link</Button>
      </form>
    </div>
  );
}

export default ForgotPassword;
