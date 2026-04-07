import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import PageWrapper from "@/components/layout/PageWrapper";
import { useAuthMutations } from "@/hooks/useAuthMutations";
import useAuthContext from "@/hooks/useAuthContext";

interface LoginPageProps {
  redirectTo?: string;
}

export default function LoginPage({ redirectTo = "/" }: LoginPageProps) {
  const navigate = useNavigate();
  const auth = useAuthContext();
  const { loginMutation } = useAuthMutations();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.email.trim() || !/^\S+@\S+\.\S+$/.test(form.email)) {
      setError("Please enter a valid email address");
      return;
    }
    if (!form.password.trim()) {
      setError("Password is required");
      return;
    }

    setError(null);
    try {
      const payload = await loginMutation.mutateAsync(form);
      const token = payload.token || payload.access_token;
      if (!token || !payload.user) {
        throw new Error("Login response is missing token or user");
      }
      auth.login(token, payload.user, payload.refresh_token || null);
      await navigate({ to: redirectTo });
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Login failed");
    }
  };

  return (
    <PageWrapper className="flex min-h-[70vh] items-center justify-center">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Login</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={onSubmit}>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={form.email}
                onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={form.password}
                onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
              />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button className="w-full" type="submit" disabled={loginMutation.isPending}>
              {loginMutation.isPending ? "Signing in..." : "Sign in"}
            </Button>
            <p className="text-sm text-muted-foreground">
              No account yet? <Link to="/register" className="text-primary">Create one</Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </PageWrapper>
  );
}
