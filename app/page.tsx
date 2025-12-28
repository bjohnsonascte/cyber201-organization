import { redirect } from "next/navigation";

export default function Home() {
  redirect("/dashboard");
  // Authentication disabled - can access dashboard directly
}

