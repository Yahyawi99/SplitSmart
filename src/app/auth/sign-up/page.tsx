"use client";

import { useEffect, useState } from "react";
import SignUpForm from "@/components/forms/sign-up/Sign-up-form";
import { Logo } from "@/components/shared";
import { useSession } from "@/lib/auth-client";
import { useRouter } from "next/navigation";

export default function SignUp() {
  const [theme, setTheme] = useState("light");
  const { data: session } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (session?.user && !session?.user.isAnonymous) {
      router.push("/groups");
      return;
    }
  }, [session, router]);


  return (
    <div
      className={`${theme} flex min-h-lvh flex-col items-center justify-center gap-6 bg-(--bg-base) px-4 py-8`}
    >
      <Logo open={true} />

      <SignUpForm />
    </div>
  );
}
