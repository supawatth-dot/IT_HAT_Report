import { LoginForm } from "./login-form";

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function LoginPage({ searchParams }: Props) {
  const params = await searchParams;
  const redirectParam = params.redirectTo;
  const redirectTo = typeof redirectParam === "string" ? redirectParam : "/ops-center";

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <LoginForm redirectTo={redirectTo} />
    </div>
  );
}
