import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { CalculatorProvider } from "@/components/CalculatorContext";

export default async function CalculatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  return <CalculatorProvider>{children}</CalculatorProvider>;
}
